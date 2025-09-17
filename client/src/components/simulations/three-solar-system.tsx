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

    // Guard: ensure the mount has a non-zero height, otherwise supply fallback
    const fallbackHeight = 600;
    if (mountRef.current.clientHeight === 0) {
      mountRef.current.style.minHeight = fallbackHeight + 'px';
    }

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || fallbackHeight;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a23); // darker blue-black
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      width / height,
      0.1,
      1000
    );
    camera.position.set(0, 20, 50);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Simple resize observer to avoid zero-size race conditions
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        if (cr.width > 0 && cr.height > 0) {
          camera.aspect = cr.width / cr.height;
          camera.updateProjectionMatrix();
          renderer.setSize(cr.width, cr.height);
        }
      }
    });
    resizeObserver.observe(mountRef.current);

    // Sun
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xfff700 // bright yellow
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Planets data (high-contrast, vivid colors)
    const planets = [
      { name: "Mercury", distance: 6, size: 0.3, color: 0xbcbcbc, speed: 0.04 }, // light gray
      { name: "Venus", distance: 8, size: 0.5, color: 0xffb347, speed: 0.03 }, // orange
      { name: "Earth", distance: 10, size: 0.6, color: 0x4fc3f7, speed: 0.02 }, // bright blue
      { name: "Mars", distance: 12, size: 0.4, color: 0xff5252, speed: 0.015 }, // red
      { name: "Jupiter", distance: 16, size: 1.2, color: 0xffe082, speed: 0.01 }, // pale yellow
      { name: "Saturn", distance: 20, size: 1.0, color: 0xfbc02d, speed: 0.008 } // gold
    ];

    const planetMeshes: THREE.Mesh[] = [];
    const ringMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x00e5ff, // cyan
      transparent: true, 
      opacity: 0.25,
      side: THREE.DoubleSide
    });

    planets.forEach((planetData) => {
      const planetGeometry = new THREE.SphereGeometry(planetData.size, 32, 32);
      const planetMaterial = new THREE.MeshLambertMaterial({ color: planetData.color });
      const planet = new THREE.Mesh(planetGeometry, planetMaterial);
      planet.position.x = planetData.distance;
      planet.userData = { ...planetData, angle: 0 };

      const orbitGeometry = new THREE.RingGeometry(planetData.distance - 0.1, planetData.distance + 0.1, 64);
      const orbit = new THREE.Mesh(orbitGeometry, ringMaterial.clone());
      orbit.rotation.x = Math.PI / 2;

      scene.add(planet);
      scene.add(orbit);
      planetMeshes.push(planet);
    });

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.8)); // brighter ambient
    const pointLight = new THREE.PointLight(0xfff700, 2, 200); // strong yellow
    pointLight.position.set(0, 0, 0);
    pointLight.castShadow = true;
    scene.add(pointLight);

    // Add background stars for contrast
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

    // Interaction state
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
      sun.rotation.y += 0.01;
      planetMeshes.forEach((planet) => {
        const data = planet.userData as any;
        data.angle += data.speed;
        planet.position.x = Math.cos(data.angle) * data.distance;
        planet.position.z = Math.sin(data.angle) * data.distance;
        planet.rotation.y += 0.02;
      });
      const radius = 50;
      camera.position.x = radius * Math.sin(mouseX * Math.PI);
      camera.position.z = radius * Math.cos(mouseX * Math.PI);
      camera.position.y = 20 + mouseY * 10;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
      mountRef.current?.removeEventListener('mousemove', onMouseMove);
      if (mountRef.current && renderer) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [topic, simulationData]);

  return (
    <div 
      ref={mountRef} 
      className="w-full h-full" 
      style={{ minHeight: 600 }}
      data-testid="three-solar-system"
    />
  );
}
