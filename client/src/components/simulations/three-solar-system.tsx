import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SimulationType } from "@/types/simulations";

interface ThreeSolarSystemProps {
  topic: string;
  simulationData: SimulationType;
}

export default function ThreeSolarSystem({ topic, simulationData }: ThreeSolarSystemProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000011);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 20, 50);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Sun
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffff00
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Planets data
    const planets = [
      { name: "Mercury", distance: 6, size: 0.3, color: 0x8c7853, speed: 0.04 },
      { name: "Venus", distance: 8, size: 0.5, color: 0xffc649, speed: 0.03 },
      { name: "Earth", distance: 10, size: 0.6, color: 0x6b93d6, speed: 0.02 },
      { name: "Mars", distance: 12, size: 0.4, color: 0xc1440e, speed: 0.015 },
      { name: "Jupiter", distance: 16, size: 1.2, color: 0xd8ca9d, speed: 0.01 },
      { name: "Saturn", distance: 20, size: 1.0, color: 0xfad5a5, speed: 0.008 }
    ];

    const planetMeshes: THREE.Mesh[] = [];
    
    planets.forEach((planetData) => {
      // Planet
      const planetGeometry = new THREE.SphereGeometry(planetData.size, 32, 32);
      const planetMaterial = new THREE.MeshLambertMaterial({ color: planetData.color });
      const planet = new THREE.Mesh(planetGeometry, planetMaterial);
      planet.position.x = planetData.distance;
      planet.userData = { ...planetData, angle: 0 };
      
      // Orbit line
      const orbitGeometry = new THREE.RingGeometry(planetData.distance - 0.1, planetData.distance + 0.1, 64);
      const orbitMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x444444, 
        transparent: true, 
        opacity: 0.3,
        side: THREE.DoubleSide
      });
      const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
      orbit.rotation.x = Math.PI / 2;
      
      scene.add(planet);
      scene.add(orbit);
      planetMeshes.push(planet);
    });

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(0, 0, 0);
    pointLight.castShadow = true;
    scene.add(pointLight);

    // Controls
    let mouseX = 0;
    let mouseY = 0;
    
    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    mountRef.current.addEventListener('mousemove', onMouseMove);

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      // Rotate sun
      sun.rotation.y += 0.01;

      // Animate planets
      planetMeshes.forEach((planet) => {
        const data = planet.userData;
        data.angle += data.speed;
        planet.position.x = Math.cos(data.angle) * data.distance;
        planet.position.z = Math.sin(data.angle) * data.distance;
        planet.rotation.y += 0.02;
      });

      // Camera orbit
      const radius = 50;
      camera.position.x = radius * Math.sin(mouseX * Math.PI);
      camera.position.z = radius * Math.cos(mouseX * Math.PI);
      camera.position.y = 20 + mouseY * 10;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (mountRef.current && renderer && camera) {
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer) {
        mountRef.current.removeChild(renderer.domElement);
        mountRef.current.removeEventListener('mousemove', onMouseMove);
      }
      window.removeEventListener('resize', handleResize);
      renderer?.dispose();
    };
  }, [topic, simulationData]);

  return (
    <div 
      ref={mountRef} 
      className="w-full h-full"
      data-testid="three-solar-system"
    />
  );
}
