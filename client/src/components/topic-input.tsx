import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TopicInputProps {
  onTopicSubmit: (topic: string) => void;
  isProcessing: boolean;
}

const SUGGESTED_TOPICS = [
  { topic: "Molecular Structure of Water", icon: "fa-atom", category: "chemistry" },
  { topic: "Solar System Mechanics", icon: "fa-globe", category: "astronomy" },
  { topic: "DNA Double Helix Structure", icon: "fa-dna", category: "biology" },
  { topic: "Quantum Wave Function", icon: "fa-wave-square", category: "physics" },
  { topic: "Neural Network Architecture", icon: "fa-brain", category: "ai" },
  { topic: "Electromagnetic Fields", icon: "fa-magnet", category: "physics" }
];

export default function TopicInput({ onTopicSubmit, isProcessing }: TopicInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = () => {
    if (inputValue.trim() && !isProcessing) {
      onTopicSubmit(inputValue.trim());
    }
  };

  const handleSuggestionClick = (topic: string) => {
    setInputValue(topic);
    onTopicSubmit(topic);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="p-6 border-b border-border">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">What would you like to explore?</h2>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Enter a topic or question..." 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground"
            disabled={isProcessing}
            data-testid="input-topic"
          />
          <Button
            onClick={handleSubmit}
            disabled={!inputValue.trim() || isProcessing}
            className="absolute right-2 top-2 w-8 h-8 bg-primary hover:bg-primary/90 rounded-md floating-action p-0"
            data-testid="button-submit-topic"
          >
            <i className="fas fa-paper-plane text-primary-foreground text-sm"></i>
          </Button>
        </div>
      </div>
      
      {/* AI Suggestions */}
      <div className="mt-4 space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Suggested Topics</h3>
        <div className="space-y-1">
          {SUGGESTED_TOPICS.map((item, index) => (
            <div 
              key={index}
              className="topic-suggestion px-3 py-2 bg-muted/50 rounded-md text-sm cursor-pointer hover:bg-muted/70 transition-colors"
              onClick={() => handleSuggestionClick(item.topic)}
              data-testid={`suggestion-${item.category}`}
            >
              <i className={`fas ${item.icon} text-accent mr-2`}></i>
              {item.topic}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
