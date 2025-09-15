import { useEffect, useRef } from "react";
import { SimulationType } from "@/types/simulations";

interface MatterPhysicsProps {
  topic: string;
  simulationData: SimulationType;
}

export default function MatterPhysics({ topic, simulationData }: MatterPhysicsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<any>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const initMatter = async () => {
      try {
        const Matter = await import('matter-js');
        const { Engine, Render, World, Bodies, Body, Mouse, MouseConstraint } = Matter;

        const engine = Engine.create();
        engineRef.current = engine;

        const render = Render.create({
          canvas: canvasRef.current!,
          engine: engine,
          options: {
            width: canvasRef.current!.offsetWidth,
            height: canvasRef.current!.offsetHeight,
            wireframes: false,
            background: 'transparent',
            showVelocity: true
          }
        });

        // Create boundaries
        const walls = [
          Bodies.rectangle(400, 0, 800, 50, { isStatic: true }),
          Bodies.rectangle(400, 600, 800, 50, { isStatic: true }),
          Bodies.rectangle(0, 300, 50, 600, { isStatic: true }),
          Bodies.rectangle(800, 300, 50, 600, { isStatic: true })
        ];

        // Create physics objects based on topic
        const objects: any[] = [];
        
        // Add some dynamic bodies
        for (let i = 0; i < 10; i++) {
          objects.push(
            Bodies.rectangle(
              200 + Math.random() * 400,
              100 + Math.random() * 200,
              40,
              40,
              {
                render: {
                  fillStyle: `hsl(${Math.random() * 360}, 70%, 60%)`
                }
              }
            )
          );
        }

        // Add some circles
        for (let i = 0; i < 5; i++) {
          objects.push(
            Bodies.circle(
              300 + Math.random() * 200,
              100,
              20,
              {
                render: {
                  fillStyle: `hsl(${Math.random() * 360}, 70%, 60%)`
                }
              }
            )
          );
        }

        // Add a pendulum
        const pendulumTop = Bodies.rectangle(400, 50, 20, 20, { isStatic: true });
        const pendulumBob = Bodies.circle(450, 200, 30, {
          render: {
            fillStyle: '#ff6b6b'
          }
        });
        
        const constraint = Matter.Constraint.create({
          bodyA: pendulumTop,
          bodyB: pendulumBob,
          length: 150,
          stiffness: 0.8
        });

        // Mouse interaction
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
          mouse: mouse,
          constraint: {
            stiffness: 0.2,
            render: {
              visible: false
            }
          } as any
        });

        // Add all bodies to world
        World.add(engine.world, [
          ...walls, 
          ...objects, 
          pendulumTop, 
          pendulumBob, 
          constraint,
          mouseConstraint
        ]);

        // Run the engine
        Engine.run(engine);
        Render.run(render);

        return () => {
          Render.stop(render);
          Engine.clear(engine);
        };
      } catch (error) {
        console.error("Failed to load Matter.js:", error);
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#888';
            ctx.fillText(`Physics simulation for: ${topic}`, 20, 50);
          }
        }
      }
    };

    initMatter();

    return () => {
      if (engineRef.current) {
        const Matter = require('matter-js');
        Matter.Engine.clear(engineRef.current);
      }
    };
  }, [topic, simulationData]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
      data-testid="matter-physics"
    />
  );
}
