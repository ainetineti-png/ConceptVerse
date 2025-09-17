import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { SimulationType } from "@/types/simulations";
import { VisualizationParameters } from "@/lib/ai-engine";

interface ThreeDynamicProps {
  topic: string;
  simulationData: SimulationType;
  visualizationParams?: VisualizationParameters;
}

export default function ThreeDynamic({ topic, simulationData, visualizationParams }: ThreeDynamicProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationRef = useRef<number>();
  const objectsRef = useRef<THREE.Object3D[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const isInitializedRef = useRef(false);
  
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [hoveredObject, setHoveredObject] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [cameraMode, setCameraMode] = useState<'orbit' | 'free' | 'follow'>('orbit');
  const [speed, setSpeed] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!mountRef.current) return;
    
    // Prevent multiple initializations
    if (isInitializedRef.current || rendererRef.current) {
      return;
    }
    
    // Ensure the container has valid dimensions before creating WebGL context
    const container = mountRef.current;
    const rect = container.getBoundingClientRect();
    
    // Wait for next frame if dimensions are not ready
    if (rect.width === 0 || rect.height === 0) {
      const timeoutId = setTimeout(() => {
        // Force a re-render after DOM is ready
        if (container.clientWidth > 0) {
          container.dispatchEvent(new Event('resize'));
        }
      }, 100);
      return () => clearTimeout(timeoutId);
    }

    const width = Math.max(rect.width, 800);
    const height = Math.max(rect.height, 600);

    // Scene setup
    const scene = new THREE.Scene();
    const bgColor = visualizationParams?.environment?.background || '#0a0a23';
    scene.background = new THREE.Color(bgColor);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 10, 30);

    // Renderer with error handling
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
        preserveDrawingBuffer: true
      });
      
      // Check if WebGL context was created successfully
      const gl = renderer.getContext();
      if (!gl) {
        console.error('WebGL context creation failed');
        return;
      }
      
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      rendererRef.current = renderer;
      container.appendChild(renderer.domElement);
      
      // Mark as initialized
      isInitializedRef.current = true;
    } catch (error) {
      console.error('Failed to create WebGL renderer:', error);
      setIsLoading(false);
      // Show fallback message
      container.innerHTML = '<div class="flex items-center justify-center h-full text-muted-foreground">WebGL is not supported in your browser</div>';
      return;
    }

    // Add OrbitControls for interactive camera movement
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 5;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI * 0.9;
    controls.autoRotate = cameraMode === 'orbit';
    controls.autoRotateSpeed = 1.0;
    controlsRef.current = controls;

    // Resize observer with safe handling
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        if (cr.width > 0 && cr.height > 0 && renderer && camera) {
          camera.aspect = cr.width / cr.height;
          camera.updateProjectionMatrix();
          renderer.setSize(cr.width, cr.height, false);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        }
      }
    });
    resizeObserver.observe(container);

    // Lighting based on environment settings
    const lightingType = visualizationParams?.environment?.lighting || 'three-point';
    
    if (lightingType === 'ambient-strong') {
      scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    } else if (lightingType === 'soft') {
      scene.add(new THREE.AmbientLight(0xffffff, 0.6));
      const softLight = new THREE.DirectionalLight(0xffffff, 0.4);
      softLight.position.set(5, 10, 5);
      scene.add(softLight);
    } else if (lightingType === 'point') {
      scene.add(new THREE.AmbientLight(0xffffff, 0.4));
      const pointLight = new THREE.PointLight(0xffff00, 2, 100);
      pointLight.position.set(0, 0, 0);
      scene.add(pointLight);
    } else {
      // Default three-point lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const keyLight = new THREE.DirectionalLight(0xffffff, 1);
      keyLight.position.set(5, 10, 5);
      const fillLight = new THREE.DirectionalLight(0x8888ff, 0.5);
      fillLight.position.set(-5, 5, -5);
      const backLight = new THREE.DirectionalLight(0xff8888, 0.3);
      backLight.position.set(0, 5, -10);
      scene.add(keyLight, fillLight, backLight);
    }

    // Clear previous objects
    objectsRef.current = [];

    // Create objects based on visualization parameters
    if (visualizationParams?.objects) {
      visualizationParams.objects.forEach((objData, index) => {
        let geometry: THREE.BufferGeometry;
        let material: THREE.Material;
        
        // Create geometry based on type
        switch (objData.type) {
          case 'sphere':
            geometry = new THREE.SphereGeometry(objData.size, 32, 32);
            break;
          case 'box':
            geometry = new THREE.BoxGeometry(objData.size, objData.size, objData.size);
            break;
          case 'cylinder':
            geometry = new THREE.CylinderGeometry(objData.size/2, objData.size/2, objData.size*2, 32);
            break;
          case 'torus':
            geometry = new THREE.TorusGeometry(objData.size, objData.size/3, 16, 100);
            break;
          case 'cone':
            geometry = new THREE.ConeGeometry(objData.size, objData.size*2, 32);
            break;
          default:
            geometry = new THREE.SphereGeometry(objData.size, 32, 32);
        }

        // Create material
        const isTransparent = objData.properties?.transparent || objData.color.includes('80');
        material = new THREE.MeshPhongMaterial({ 
          color: objData.color.substring(0, 7), // Remove alpha channel if present
          transparent: isTransparent,
          opacity: isTransparent ? 0.7 : 1,
          emissive: objData.animation === 'glow' ? objData.color : undefined,
          emissiveIntensity: 0.2
        });

        const mesh = new THREE.Mesh(geometry, material);
        
        // Set position
        if (objData.position) {
          mesh.position.set(objData.position.x, objData.position.y, objData.position.z);
        } else if (objData.properties?.distance) {
          // For orbiting objects
          mesh.position.x = objData.properties.distance;
        }

        // Store animation data
        mesh.userData = {
          ...objData,
          angle: 0,
          originalY: objData.position?.y || 0,
          originalColor: material.color.clone(),
          originalEmissive: material.emissive ? material.emissive.clone() : new THREE.Color(0x000000)
        };
        
        // Enable shadows
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        scene.add(mesh);
        objectsRef.current.push(mesh);

        // Add label if specified
        if (visualizationParams.labels && visualizationParams.labels[index]) {
          // Labels could be added with CSS3DRenderer or sprites
        }
      });
    } else {
      // Fallback: Create a simple visualization based on topic
      const geometry = new THREE.BoxGeometry(2, 2, 2);
      const material = new THREE.MeshPhongMaterial({ color: 0x00ff00 });
      const cube = new THREE.Mesh(geometry, material);
      scene.add(cube);
      objectsRef.current.push(cube);
    }

    // Add effects
    if (visualizationParams?.environment?.effects) {
      visualizationParams.environment.effects.forEach(effect => {
        switch (effect) {
          case 'stars':
            for (let i = 0; i < 200; i++) {
              const starGeometry = new THREE.SphereGeometry(0.05, 8, 8);
              const starMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
              const star = new THREE.Mesh(starGeometry, starMaterial);
              star.position.set(
                (Math.random() - 0.5) * 100,
                (Math.random() - 0.5) * 60,
                (Math.random() - 0.5) * 100
              );
              scene.add(star);
            }
            break;
          case 'grid':
            const gridHelper = new THREE.GridHelper(50, 50, 0x444444, 0x222222);
            scene.add(gridHelper);
            break;
          case 'orbits':
            objectsRef.current.forEach(obj => {
              if (obj.userData.properties?.distance) {
                const orbitGeometry = new THREE.RingGeometry(
                  obj.userData.properties.distance - 0.1,
                  obj.userData.properties.distance + 0.1,
                  64
                );
                const orbitMaterial = new THREE.MeshBasicMaterial({
                  color: 0x00ffff,
                  transparent: true,
                  opacity: 0.3,
                  side: THREE.DoubleSide
                });
                const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
                orbit.rotation.x = Math.PI / 2;
                scene.add(orbit);
              }
            });
            break;
        }
      });
    }

    // Mouse interaction handlers
    const onMouseMove = (event: MouseEvent) => {
      const rect = mountRef.current!.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      // Check for hover
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(objectsRef.current);
      
      // Reset previous hover
      objectsRef.current.forEach(obj => {
        if (obj.userData.name !== selectedObject && obj.userData.name !== hoveredObject) {
          const mesh = obj as THREE.Mesh;
          const material = mesh.material as THREE.MeshPhongMaterial;
          if (material.emissive) {
            material.emissive = obj.userData.originalEmissive;
          }
        }
      });
      
      if (intersects.length > 0) {
        const hoveredObj = intersects[0].object;
        setHoveredObject(hoveredObj.userData.name);
        renderer.domElement.style.cursor = 'pointer';
        
        // Highlight hovered object
        const mesh = hoveredObj as THREE.Mesh;
        const material = mesh.material as THREE.MeshPhongMaterial;
        if (material.emissive && hoveredObj.userData.name !== selectedObject) {
          material.emissive = new THREE.Color(0x444444);
        }
      } else {
        setHoveredObject(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };
    
    const onClick = (event: MouseEvent) => {
      event.preventDefault();
      
      const rect = mountRef.current!.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(objectsRef.current);
      
      if (intersects.length > 0) {
        const clickedObj = intersects[0].object;
        setSelectedObject(clickedObj.userData.name);
        
        // Visual feedback for selection
        const mesh = clickedObj as THREE.Mesh;
        const material = mesh.material as THREE.MeshPhongMaterial;
        
        // Reset all objects
        objectsRef.current.forEach(obj => {
          const objMesh = obj as THREE.Mesh;
          const objMat = objMesh.material as THREE.MeshPhongMaterial;
          objMat.color = obj.userData.originalColor;
        });
        
        // Highlight selected object
        material.color = new THREE.Color(0x00ff00);
        
        // Focus camera on object
        if (cameraMode === 'follow') {
          controls.target.copy(clickedObj.position);
          controls.update();
        }
      } else {
        setSelectedObject(null);
        // Reset all objects
        objectsRef.current.forEach(obj => {
          const objMesh = obj as THREE.Mesh;
          const objMat = objMesh.material as THREE.MeshPhongMaterial;
          objMat.color = obj.userData.originalColor;
        });
      }
    };
    
    const onWheel = (event: WheelEvent) => {
      // Custom zoom speed adjustment
      controls.zoomSpeed = Math.abs(event.deltaY) > 100 ? 2.0 : 1.0;
    };
    
    const onDoubleClick = (event: MouseEvent) => {
      event.preventDefault();
      // Reset camera position
      controls.reset();
    };
    
    // Add event listeners
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    renderer.domElement.addEventListener('dblclick', onDoubleClick);

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      // Update controls
      controls.update();

      // Animate objects only if not paused
      if (!isPaused) {
        objectsRef.current.forEach((obj) => {
          const data = obj.userData;
          const animSpeed = speed;
          
          switch (data.animation) {
            case 'rotate':
              obj.rotation.y += 0.01 * animSpeed;
              break;
            case 'orbit':
            case 'orbit-fast':
              const orbitSpeed = data.animation === 'orbit-fast' ? 
                (data.properties?.speed || 0.05) * 2 : 
                (data.properties?.speed || 0.02);
              data.angle += orbitSpeed * animSpeed;
              if (data.properties?.distance) {
                obj.position.x = Math.cos(data.angle) * data.properties.distance;
                obj.position.z = Math.sin(data.angle) * data.properties.distance;
              }
              obj.rotation.y += 0.02 * animSpeed;
              break;
            case 'bounce':
              data.angle += 0.05 * animSpeed;
              obj.position.y = data.originalY + Math.sin(data.angle) * 0.5;
              break;
            case 'float':
              data.angle += 0.02 * animSpeed;
              obj.position.y = data.originalY + Math.sin(data.angle) * 0.3;
              obj.rotation.x += 0.005 * animSpeed;
              obj.rotation.z += 0.005 * animSpeed;
              break;
          }
        });
      }

      renderer.render(scene, camera);
    };
    animate();
    
    // Mark loading as complete
    setIsLoading(false);

    return () => {
      // Cancel animation frame
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = undefined;
      }
      
      // Disconnect resize observer
      resizeObserver?.disconnect();
      
      // Clean up Three.js objects
      objectsRef.current.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(mat => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      
      // Clear the scene
      if (scene) {
        scene.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });
        scene.clear();
      }
      
      // Remove event listeners safely
      if (renderer && renderer.domElement) {
        renderer.domElement.removeEventListener('mousemove', onMouseMove);
        renderer.domElement.removeEventListener('click', onClick);
        renderer.domElement.removeEventListener('wheel', onWheel);
        renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      }
      
      // Clean up controls
      if (controls) {
        controls.dispose();
      }
      
      // Remove canvas from DOM and dispose renderer
      if (container && renderer && renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      
      // Dispose renderer and force WebGL context loss
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        rendererRef.current = null;
      }
      
      // Clear refs
      sceneRef.current = null;
      controlsRef.current = null;
      objectsRef.current = [];
      isInitializedRef.current = false;
    };
  }, [topic, simulationData, visualizationParams, isPaused, cameraMode, speed]);

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-background/50">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Initializing 3D environment...</p>
          </div>
        </div>
      )}
      <div 
        ref={mountRef} 
        className="w-full h-full" 
        style={{ minHeight: 600, opacity: isLoading ? 0 : 1, transition: 'opacity 0.3s' }}
        data-testid="three-dynamic"
      />
      
      {/* Header Info */}
      <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md p-3 rounded-lg shadow-lg border border-border/50">
        <h3 className="text-lg font-semibold text-foreground">{topic}</h3>
        <p className="text-sm text-muted-foreground">Interactive 3D Visualization</p>
        {hoveredObject && (
          <div className="mt-2 text-xs text-accent">
            Hovering: {hoveredObject}
          </div>
        )}
        {selectedObject && (
          <div className="mt-1 text-xs text-green-500">
            Selected: {selectedObject}
          </div>
        )}
      </div>

      {/* Interactive Controls */}
      <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-md p-3 rounded-lg shadow-lg border border-border/50 space-y-2">
        <div className="text-xs text-muted-foreground font-semibold mb-2">CONTROLS</div>
        
        {/* Play/Pause */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="w-full px-3 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-2"
        >
          <i className={`fas ${isPaused ? 'fa-play' : 'fa-pause'}`}></i>
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        {/* Camera Mode */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Camera Mode</label>
          <select 
            value={cameraMode}
            onChange={(e) => {
              setCameraMode(e.target.value as any);
              if (controlsRef.current) {
                controlsRef.current.autoRotate = e.target.value === 'orbit';
              }
            }}
            className="w-full px-2 py-1 bg-input border border-border rounded text-xs"
          >
            <option value="orbit">Auto Orbit</option>
            <option value="free">Free Control</option>
            <option value="follow">Follow Object</option>
          </select>
        </div>

        {/* Speed Control */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Animation Speed</label>
          <input 
            type="range" 
            min="0" 
            max="3" 
            step="0.1" 
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full"
          />
          <div className="text-xs text-center text-muted-foreground">{speed.toFixed(1)}x</div>
        </div>

        {/* Reset Button */}
        <button
          onClick={() => {
            if (controlsRef.current) {
              controlsRef.current.reset();
            }
            setSelectedObject(null);
            setSpeed(1);
          }}
          className="w-full px-3 py-1.5 bg-secondary/20 hover:bg-secondary/30 text-secondary-foreground rounded-md text-xs font-medium transition-colors"
        >
          <i className="fas fa-undo mr-2"></i>
          Reset View
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-md px-3 py-2 rounded-lg shadow-lg border border-border/50">
        <div className="text-xs text-muted-foreground space-y-1">
          <div><kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">🖱️ Left Drag</kbd> Rotate View</div>
          <div><kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">🖱️ Right Drag</kbd> Pan View</div>
          <div><kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">🖱️ Scroll</kbd> Zoom In/Out</div>
          <div><kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">🖱️ Click</kbd> Select Object</div>
          <div><kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">🖱️ Double-Click</kbd> Reset Camera</div>
        </div>
      </div>

      {/* Object Info Panel */}
      {selectedObject && (
        <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-md p-3 rounded-lg shadow-lg border border-border/50 max-w-xs">
          <div className="text-sm font-semibold text-foreground mb-2">
            {selectedObject}
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <div>Type: {visualizationParams?.objects?.find(o => o.name === selectedObject)?.type || 'Unknown'}</div>
            <div>Size: {visualizationParams?.objects?.find(o => o.name === selectedObject)?.size || 'N/A'}</div>
            <div className="mt-2 p-2 bg-muted/20 rounded">
              {visualizationParams?.educationalContent ? 
                <p className="text-xs">{visualizationParams.educationalContent.substring(0, 150)}...</p> :
                <p className="text-xs italic">Click on different objects to explore the {topic} visualization.</p>
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
