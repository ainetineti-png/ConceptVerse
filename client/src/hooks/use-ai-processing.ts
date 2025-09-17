import { useState, useEffect, useCallback } from "react";
import { aiEngine, AIProcessingResult } from "@/lib/ai-engine";
import { LibraryType } from "@/types/simulations";

export function useAiProcessing() {
  const [isAiReady, setIsAiReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [lastResult, setLastResult] = useState<AIProcessingResult | null>(null);

  useEffect(() => {
    const initializeAI = async () => {
      try {
        const success = await aiEngine.initialize();
        setIsAiReady(success);
      } catch (error) {
        console.error("Failed to initialize AI:", error);
        setIsAiReady(false);
      }
    };

    initializeAI();
  }, []);

  const processTopicWithAI = useCallback(async (
    topic: string, 
    preferredLibrary?: LibraryType
  ): Promise<AIProcessingResult | null> => {
    if (!isAiReady || !topic.trim()) {
      return null;
    }

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      // Simulate processing progress
      const progressInterval = setInterval(() => {
        setProcessingProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          return newProgress >= 95 ? 95 : newProgress;
        });
      }, 200);

      const result = await aiEngine.processTopicWithAI(topic);
      
      clearInterval(progressInterval);
      setProcessingProgress(100);
      
      // Add preferred library if specified
      if (preferredLibrary && !result.suggestedLibraries.includes(preferredLibrary)) {
        result.suggestedLibraries.unshift(preferredLibrary);
      }

      setLastResult(result);

      // Reset progress after a delay
      setTimeout(() => {
        setProcessingProgress(0);
        setIsProcessing(false);
      }, 500);

      return result;
    } catch (error) {
      console.error("AI processing failed:", error);
      setProcessingProgress(0);
      setIsProcessing(false);
      return null;
    }
  }, [isAiReady]);

  // Expose a reset method for parent to clear lastResult
  const resetResult = useCallback(() => setLastResult(null), []);

  return {
    isAiReady,
    isProcessing,
    processingProgress,
    lastResult,
    processTopicWithAI,
    resetResult
  };
}
