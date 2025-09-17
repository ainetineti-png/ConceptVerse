import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { SimulationType, LibraryType } from "@/types/simulations";
import { AIProcessingResult } from "@/lib/ai-engine";

// Lazy load simulation components for better performance
const ThreeDynamic = lazy(() => import("@/components/simulations/three-dynamic"));
const BabylonMolecules = lazy(() => import("@/components/simulations/babylon-molecules"));
const MatterPhysics = lazy(() => import("@/components/simulations/matter-physics"));
const PhaserGame = lazy(() => import("@/components/simulations/phaser-game"));
const VisNetwork = lazy(() => import("@/components/simulations/vis-network"));
const ReactThreeScene = lazy(() => import("@/components/simulations/react-three-scene"));
const ZdogIllustration = lazy(() => import("@/components/simulations/zdog-illustration"));
const CytoscapeNetwork = lazy(() => import("@/components/simulations/cytoscape-network"));
const EChartsVisualization = lazy(() => import("@/components/simulations/echarts-visualization"));

interface VisualizationCanvasProps {
  activeSimulation: SimulationType | null;
  selectedLibrary: LibraryType;
  topic: string;
  isWebGPUSupported: boolean;
  aiResult?: AIProcessingResult | null;
}

export default function VisualizationCanvas({ 
  activeSimulation, 
  selectedLibrary, 
  topic,
  isWebGPUSupported,
  aiResult 
}: VisualizationCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const renderSimulation = () => {
    if (!activeSimulation || !topic) {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <i className="fas fa-cube text-3xl text-primary"></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-muted-foreground">Ready to Visualize</h3>
              <p className="text-sm text-muted-foreground/70">Enter a topic to generate an interactive 3D simulation</p>
            </div>
            <button 
              className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors floating-action"
              data-testid="button-generate-visualization"
            >
              <i className="fas fa-magic mr-2"></i>
              Generate Visualization
            </button>
          </div>
        </div>
      );
    }

    // Get visualization parameters from either activeSimulation or aiResult
    const visualizationParams = activeSimulation?.visualizationParams || aiResult?.visualizationParams;

    const SimulationComponent = () => {
      switch (activeSimulation.library) {
        case "threejs":
          return <ThreeDynamic 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "babylonjs":
          return <BabylonMolecules 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "matterjs":
          return <MatterPhysics 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "phaserjs":
          return <PhaserGame 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "visjs":
          return <VisNetwork 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "reactthree":
          return <ReactThreeScene 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "zdog":
          return <ZdogIllustration 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "cytoscape":
          return <CytoscapeNetwork 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        case "echarts":
          return <EChartsVisualization 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
        default:
          return <ThreeDynamic 
            topic={topic} 
            simulationData={activeSimulation} 
            visualizationParams={visualizationParams}
          />;
      }
    };

    return (
      <Suspense fallback={
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-muted-foreground">Loading simulation...</p>
          </div>
        </div>
      }>
        <SimulationComponent />
      </Suspense>
    )
  };

  const handleFullscreen = () => {
    if (!isFullscreen) {
      canvasRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleScreenshot = () => {
    // Implementation would depend on the active simulation
    console.log("Taking screenshot...");
  };

  const handleDownload = () => {
    // Implementation would depend on the active simulation
    console.log("Downloading simulation...");
  };

  return (
    <div 
      ref={canvasRef}
      className="visualization-canvas rounded-lg relative"
      data-testid="visualization-canvas"
    >
      {renderSimulation()}
      
      {/* WebGPU Status Indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-2 glass-effect px-3 py-2 rounded-lg">
        <div className={`w-2 h-2 rounded-full pulse-dot ${isWebGPUSupported ? 'bg-accent' : 'bg-destructive'}`}></div>
        <span className="text-xs text-muted-foreground">
          {isWebGPUSupported ? 'WebGPU Ready' : 'WebAssembly Fallback'}
        </span>
      </div>
      
      {/* Canvas Controls Overlay */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button 
          onClick={handleFullscreen}
          className="w-10 h-10 glass-effect hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors"
          data-testid="button-fullscreen"
        >
          <i className="fas fa-expand text-muted-foreground"></i>
        </button>
        <button 
          onClick={handleScreenshot}
          className="w-10 h-10 glass-effect hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors"
          data-testid="button-screenshot"
        >
          <i className="fas fa-camera text-muted-foreground"></i>
        </button>
        <button 
          onClick={handleDownload}
          className="w-10 h-10 glass-effect hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors"
          data-testid="button-download"
        >
          <i className="fas fa-download text-muted-foreground"></i>
        </button>
      </div>
    </div>
  );
}
