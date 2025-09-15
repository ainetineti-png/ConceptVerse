import { useEffect, useRef } from "react";
import { SimulationType } from "@/types/simulations";

interface BabylonMoleculesProps {
  topic: string;
  simulationData: SimulationType;
}

export default function BabylonMolecules({ topic, simulationData }: BabylonMoleculesProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Create canvas for Babylon.js
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    mountRef.current.appendChild(canvas);

    // Import and initialize Babylon.js when needed
    const initBabylon = async () => {
      try {
        const BABYLON = await import('@babylonjs/core');
        const engine = new BABYLON.Engine(canvas, true);
        const scene = new BABYLON.Scene(engine);

        // Camera
        const camera = new BABYLON.ArcRotateCamera(
          "camera",
          -Math.PI / 2,
          Math.PI / 2.5,
          10,
          BABYLON.Vector3.Zero(),
          scene
        );
        camera.attachControl(canvas, true);

        // Light
        const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
        light.intensity = 0.7;

        // Create molecular structure (water molecule example)
        // Oxygen atom (center)
        const oxygenSphere = BABYLON.MeshBuilder.CreateSphere("oxygen", { diameter: 1.2 }, scene);
        oxygenSphere.position = BABYLON.Vector3.Zero();
        oxygenSphere.material = new BABYLON.StandardMaterial("oxygenMat", scene);
        (oxygenSphere.material as any).diffuseColor = new BABYLON.Color3(1, 0, 0); // Red

        // Hydrogen atoms
        const hydrogen1 = BABYLON.MeshBuilder.CreateSphere("hydrogen1", { diameter: 0.8 }, scene);
        hydrogen1.position = new BABYLON.Vector3(-1.5, 0.5, 0);
        hydrogen1.material = new BABYLON.StandardMaterial("hydrogenMat1", scene);
        (hydrogen1.material as any).diffuseColor = new BABYLON.Color3(1, 1, 1); // White

        const hydrogen2 = BABYLON.MeshBuilder.CreateSphere("hydrogen2", { diameter: 0.8 }, scene);
        hydrogen2.position = new BABYLON.Vector3(1.5, 0.5, 0);
        hydrogen2.material = new BABYLON.StandardMaterial("hydrogenMat2", scene);
        (hydrogen2.material as any).diffuseColor = new BABYLON.Color3(1, 1, 1); // White

        // Bonds (cylinders)
        const bond1 = BABYLON.MeshBuilder.CreateCylinder("bond1", { 
          height: 1.8, 
          diameter: 0.1 
        }, scene);
        bond1.position = new BABYLON.Vector3(-0.75, 0.25, 0);
        bond1.rotation.z = Math.PI / 6;
        bond1.material = new BABYLON.StandardMaterial("bondMat", scene);
        (bond1.material as any).diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.5);

        const bond2 = BABYLON.MeshBuilder.CreateCylinder("bond2", { 
          height: 1.8, 
          diameter: 0.1 
        }, scene);
        bond2.position = new BABYLON.Vector3(0.75, 0.25, 0);
        bond2.rotation.z = -Math.PI / 6;
        bond2.material = new BABYLON.StandardMaterial("bondMat2", scene);
        (bond2.material as any).diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.5);

        // Animation
        scene.registerBeforeRender(() => {
          oxygenSphere.rotation.y += 0.01;
          hydrogen1.rotation.y += 0.02;
          hydrogen2.rotation.y += 0.02;
        });

        // Render loop
        engine.runRenderLoop(() => {
          scene.render();
        });

        // Resize
        window.addEventListener('resize', () => {
          engine.resize();
        });

        return () => {
          engine.dispose();
        };
      } catch (error) {
        console.error("Failed to load Babylon.js:", error);
        // Fallback to simple message
        if (mountRef.current) {
          mountRef.current.innerHTML = `
            <div class="flex items-center justify-center h-full">
              <p class="text-muted-foreground">Babylon.js molecular visualization for: ${topic}</p>
            </div>
          `;
        }
      }
    };

    initBabylon();

    return () => {
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, [topic, simulationData]);

  return (
    <div 
      ref={mountRef} 
      className="w-full h-full"
      data-testid="babylon-molecules"
    />
  );
}
