import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Text, Environment, PerspectiveCamera } from '@react-three/drei';
import { SimulationType } from '@/types/simulations';
import * as THREE from 'three';

interface ReactThreeSceneProps {
  topic: string;
  simulationData: SimulationType;
}

function RotatingObject({ position, color }: { position: [number, number, number], color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <Box
      ref={meshRef}
      position={position}
      args={[1, 1, 1]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <meshStandardMaterial color={hovered ? 'hotpink' : color} />
    </Box>
  );
}

function Scene({ topic }: { topic: string }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} />
      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      
      <Text
        position={[0, 3, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {topic}
      </Text>

      <RotatingObject position={[-2, 0, 0]} color="orange" />
      <RotatingObject position={[2, 0, 0]} color="cyan" />
      <RotatingObject position={[0, 0, 0]} color="lime" />

      <Sphere args={[0.5]} position={[0, -2, 0]}>
        <meshStandardMaterial color="purple" metalness={0.8} roughness={0.2} />
      </Sphere>

      <Environment preset="sunset" />
    </>
  );
}

export default function ReactThreeScene({ topic, simulationData }: ReactThreeSceneProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setIsLoaded(true), 500);
  }, []);

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading React Three Fiber scene...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[600px] bg-gradient-to-br from-slate-900 to-slate-700">
      <Canvas>
        <Scene topic={topic} />
      </Canvas>
      <div className="absolute bottom-4 left-4 text-white text-xs bg-black/50 px-3 py-2 rounded">
        <p>React Three Fiber • Declarative 3D</p>
        <p>Drag to rotate • Scroll to zoom</p>
      </div>
    </div>
  );
}