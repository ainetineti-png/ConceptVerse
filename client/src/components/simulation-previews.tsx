import { useState, useEffect } from "react";
import { SimulationType } from "@/types/simulations";
import { simulationFactory } from "@/lib/simulation-factory";

interface SimulationPreviewsProps {
  topic: string;
  onSimulationSelect: (simulation: SimulationType) => void;
  isProcessing: boolean;
}

export default function SimulationPreviews({ 
  topic, 
  onSimulationSelect, 
  isProcessing 
}: SimulationPreviewsProps) {
  const [availableSimulations, setAvailableSimulations] = useState<SimulationType[]>([]);

  useEffect(() => {
    if (topic && !isProcessing) {
      const simulations = simulationFactory.generateSimulations(topic);
      setAvailableSimulations(simulations);
    }
  }, [topic, isProcessing]);

  if (!topic || isProcessing) {
    return (
      <div className="border-t border-border bg-card/30 p-6">
        <div className="flex items-center justify-center py-8">
          <p className="text-muted-foreground">
            {isProcessing ? "Generating simulations..." : "Enter a topic to see available simulations"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-card/30 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Available Simulations</h3>
        <span className="text-sm text-muted-foreground">
          Based on your topic: <span className="text-accent font-medium">"{topic}"</span>
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {availableSimulations.map((simulation, index) => (
          <div 
            key={index}
            className="simulation-preview p-4 rounded-lg cursor-pointer transition-all"
            onClick={() => onSimulationSelect(simulation)}
            data-testid={`simulation-${simulation.library}-${index}`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-8 h-8 ${simulation.color}/20 rounded-lg flex items-center justify-center`}>
                <i className={`fas ${simulation.icon} ${simulation.color} text-sm`}></i>
              </div>
              <div>
                <h4 className="font-medium text-sm">{simulation.title}</h4>
                <p className="text-xs text-muted-foreground">{simulation.library} + {simulation.technology}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-3">{simulation.description}</p>
            <div className="flex items-center justify-between">
              <span className={`text-xs ${simulation.color}/10 ${simulation.color} px-2 py-1 rounded-full`}>
                {simulation.category}
              </span>
              <i className="fas fa-chevron-right text-muted-foreground text-xs"></i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
