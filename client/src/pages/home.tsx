import { useState, useEffect } from "react";
import AiStatus from "@/components/ai-status";
import TopicInput from "@/components/topic-input";
import LibrarySelector from "@/components/library-selector";
import VisualizationCanvas from "@/components/visualization-canvas";
import SimulationPreviews from "@/components/simulation-previews";
import ControlPanel from "@/components/control-panel";
import PerformanceMonitor from "@/components/performance-monitor";
import { useAiProcessing } from "@/hooks/use-ai-processing";
import { useWebGPU } from "@/hooks/use-webgpu";
import { SimulationType, LibraryType } from "@/types/simulations";
import { simulationFactory } from "@/lib/simulation-factory";

export default function Home() {
  const [selectedLibrary, setSelectedLibrary] = useState<LibraryType>("threejs");
  const [currentTopic, setCurrentTopic] = useState<string>("");
  const [activeSimulation, setActiveSimulation] = useState<SimulationType | null>(null);
  const [simulations, setSimulations] = useState<SimulationType[]>([]);
  
  const { isWebGPUSupported, initializeWebGPU } = useWebGPU();
  const { 
    processTopicWithAI, 
    isProcessing, 
    processingProgress, 
    isAiReady,
    lastResult,
    resetResult
  } = useAiProcessing();

  useEffect(() => {
    initializeWebGPU();
  }, [initializeWebGPU]);

  const handleTopicSubmit = async (topic: string) => {
    setCurrentTopic(topic);
    resetResult();
    const aiResult = await processTopicWithAI(topic, selectedLibrary);
    const generated = simulationFactory.generateSimulations(
      topic,
      aiResult?.suggestedLibraries,
      aiResult?.visualizationParams
    );
    setSimulations(generated);
    setActiveSimulation(generated[0] || null);
  };

  const handleSimulationSelect = (simulation: SimulationType) => {
    setActiveSimulation(simulation);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-brain text-primary-foreground"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold">VisualMind AI</h1>
                <p className="text-xs text-muted-foreground">Interactive Learning Platform</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <AiStatus isReady={isAiReady} />
              <button className="w-10 h-10 bg-muted hover:bg-muted/80 rounded-lg flex items-center justify-center transition-colors">
                <i className="fas fa-cog text-muted-foreground"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-80 bg-card border-r border-border flex flex-col">
          <TopicInput 
            onTopicSubmit={handleTopicSubmit}
            isProcessing={isProcessing}
          />
          
            <LibrarySelector 
            selectedLibrary={selectedLibrary}
            onLibraryChange={setSelectedLibrary}
          />
          
          <ControlPanel 
            activeSimulation={activeSimulation}
            isWebGPUSupported={isWebGPUSupported}
          />
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          <div className="flex-1 p-6">
            <VisualizationCanvas 
              activeSimulation={activeSimulation}
              selectedLibrary={selectedLibrary}
              topic={currentTopic}
              isWebGPUSupported={isWebGPUSupported}
              aiResult={lastResult}
            />
          </div>
          
          <SimulationPreviews 
            topic={currentTopic}
            simulations={simulations}
            onSimulationSelect={handleSimulationSelect}
            isProcessing={isProcessing}
          />
        </main>
      </div>

      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full mx-4 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold mb-2">Processing with AI</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Analyzing topic and generating visualization...
            </p>
            <div className="w-full bg-muted rounded-full h-2 mb-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${processingProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground">Using Ollama • Local AI Processing</p>
          </div>
        </div>
      )}

      {/* Floating Help Button */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-accent hover:bg-accent/90 text-accent-foreground rounded-full shadow-lg flex items-center justify-center transition-all duration-300 floating-action z-40">
        <i className="fas fa-question text-lg"></i>
      </button>

      {/* Performance Monitor */}
      <PerformanceMonitor />
    </div>
  );
}
