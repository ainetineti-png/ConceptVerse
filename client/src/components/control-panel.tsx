import { useState } from "react";
import { SimulationType } from "@/types/simulations";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface ControlPanelProps {
  activeSimulation: SimulationType | null;
  isWebGPUSupported: boolean;
}

export default function ControlPanel({ activeSimulation, isWebGPUSupported }: ControlPanelProps) {
  const [animationSpeed, setAnimationSpeed] = useState([50]);
  const [zoomLevel, setZoomLevel] = useState([75]);
  const [isPlaying, setIsPlaying] = useState(true);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // Send control to active simulation
  };

  const handleReset = () => {
    setAnimationSpeed([50]);
    setZoomLevel([75]);
    setIsPlaying(true);
    // Reset active simulation
  };

  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="control-panel p-4 rounded-lg">
        <h3 className="text-sm font-semibold mb-3">Interaction Controls</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Animation</span>
            <div className="flex gap-1">
              <button 
                onClick={handleReset}
                className="w-8 h-8 bg-muted hover:bg-muted/80 rounded text-xs transition-colors"
                data-testid="button-reset"
              >
                <i className="fas fa-undo"></i>
              </button>
              <button 
                onClick={handlePlayPause}
                className="w-8 h-8 bg-muted hover:bg-muted/80 rounded text-xs transition-colors"
                data-testid="button-play-pause"
              >
                <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
              </button>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Animation Speed</label>
            <Slider
              value={animationSpeed}
              onValueChange={setAnimationSpeed}
              max={100}
              step={1}
              className="w-full"
              data-testid="slider-animation-speed"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Zoom Level</label>
            <Slider
              value={zoomLevel}
              onValueChange={setZoomLevel}
              max={100}
              step={1}
              className="w-full"
              data-testid="slider-zoom-level"
            />
          </div>
        </div>
      </div>
      
      {/* Performance Info */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Performance</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Acceleration:</span>
            <span className={isWebGPUSupported ? "text-accent" : "text-destructive"}>
              {isWebGPUSupported ? "WebGPU" : "WebAssembly"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">FPS:</span>
            <span className="text-foreground">60</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Memory:</span>
            <span className="text-foreground">2.1GB</span>
          </div>
        </div>
      </div>
      
      {/* Educational Games */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Learning Games</h3>
        <Button 
          variant="default"
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
          data-testid="button-launch-quiz"
        >
          <i className="fas fa-gamepad mr-2"></i>
          Launch Interactive Quiz
        </Button>
        <Button 
          variant="secondary"
          className="w-full"
          data-testid="button-launch-puzzle"
        >
          <i className="fas fa-puzzle-piece mr-2"></i>
          Start Drag & Drop Challenge
        </Button>
      </div>
    </div>
  );
}
