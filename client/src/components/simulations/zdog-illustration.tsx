import { useRef, useEffect, useState } from 'react';
import { SimulationType } from '@/types/simulations';
import * as Zdog from 'zdog';

interface ZdogIllustrationProps {
  topic: string;
  simulationData: SimulationType;
}

export default function ZdogIllustration({ topic, simulationData }: ZdogIllustrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!canvasRef.current) return;

    // Create Zdog illustration
    const illo = new Zdog.Illustration({
      element: canvasRef.current,
      zoom: 4,
      dragRotate: true,
      onDragStart: () => {},
    });

    // Create a simple 3D scene
    // Main shape
    new Zdog.Box({
      addTo: illo,
      width: 100,
      height: 100,
      depth: 100,
      stroke: false,
      color: '#C25',
      leftFace: '#EA0',
      rightFace: '#E62',
      topFace: '#ED0',
      bottomFace: '#636',
    });

    // Add spheres around
    const TAU = Zdog.TAU;
    for (let i = 0; i < 6; i++) {
      const angle = (TAU / 6) * i;
      new Zdog.Shape({
        addTo: illo,
        stroke: 30,
        translate: {
          x: Math.cos(angle) * 80,
          y: 0,
          z: Math.sin(angle) * 80,
        },
        color: `hsl(${i * 60}, 100%, 50%)`,
      });
    }

    // Add text-like element (simplified)
    new Zdog.Ellipse({
      addTo: illo,
      diameter: 40,
      stroke: 5,
      color: '#FFF',
      translate: { y: -80 },
    });

    setIsLoaded(true);

    function animate() {
      illo.rotate.y += 0.01;
      illo.updateRenderGraph();
      animationRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading Zdog illustration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[600px] bg-gradient-to-br from-purple-100 to-pink-100 relative">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
      <div className="absolute top-4 left-4">
        <h3 className="text-2xl font-bold text-purple-900">{topic}</h3>
        <p className="text-sm text-purple-700">Zdog 3D Illustration</p>
      </div>
      <div className="absolute bottom-4 left-4 text-purple-900 text-xs bg-white/70 px-3 py-2 rounded">
        <p>Flat 3D Design • Drag to rotate</p>
        <p>Playful, pseudo-3D engine</p>
      </div>
    </div>
  );
}