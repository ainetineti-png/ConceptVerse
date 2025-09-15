import { LibraryType } from "@/types/simulations";

export interface AIProcessingResult {
  topic: string;
  suggestedLibraries: LibraryType[];
  visualizationConcepts: string[];
  complexity: 'basic' | 'intermediate' | 'advanced';
  gameElements: string[];
}

class AIEngine {
  private isInitialized = false;
  private engine: any = null;

  async initialize(): Promise<boolean> {
    try {
      // Try to initialize WebLLM
      const { CreateMLCEngine } = await import('@mlc-ai/web-llm');
      
      this.engine = await CreateMLCEngine('Phi-3.5-mini-instruct-q4f16_1-MLC', {
        initProgressCallback: (progress) => {
          console.log(`AI Model Loading: ${progress.progress}%`);
        }
      });

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.warn("WebLLM not available, falling back to Transformers.js");
      
      try {
        // Fallback to Transformers.js
        const { pipeline } = await import('@xenova/transformers');
        this.engine = await pipeline('text-classification', 'Xenova/distilbert-base-uncased');
        this.isInitialized = true;
        return true;
      } catch (fallbackError) {
        console.error("Failed to initialize AI models:", fallbackError);
        return false;
      }
    }
  }

  async processTopicWithAI(topic: string): Promise<AIProcessingResult> {
    if (!this.isInitialized) {
      throw new Error("AI Engine not initialized");
    }

    try {
      if (this.engine.chat) {
        // WebLLM path
        const prompt = `Analyze this educational topic and suggest visualizations: "${topic}". 
        Respond with JSON containing:
        - suggestedLibraries: array of best libraries (threejs, babylonjs, matterjs, phaserjs, visjs, aframe)
        - visualizationConcepts: array of specific visualization ideas
        - complexity: basic/intermediate/advanced
        - gameElements: array of educational game mechanics`;

        const response = await this.engine.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 500
        });

        try {
          return JSON.parse(response.choices[0].message.content);
        } catch (parseError) {
          return this.getFallbackAnalysis(topic);
        }
      } else {
        // Transformers.js fallback - simple classification
        return this.getFallbackAnalysis(topic);
      }
    } catch (error) {
      console.error("AI processing error:", error);
      return this.getFallbackAnalysis(topic);
    }
  }

  private getFallbackAnalysis(topic: string): AIProcessingResult {
    const topicLower = topic.toLowerCase();
    
    // Rule-based analysis for fallback
    let suggestedLibraries: LibraryType[] = ['threejs'];
    let complexity: 'basic' | 'intermediate' | 'advanced' = 'basic';
    let visualizationConcepts: string[] = [];
    let gameElements: string[] = [];

    // Physics topics
    if (topicLower.includes('physics') || topicLower.includes('force') || topicLower.includes('motion')) {
      suggestedLibraries = ['matterjs', 'threejs'];
      visualizationConcepts = ['Force vectors', 'Collision simulation', 'Pendulum motion'];
      gameElements = ['Drag and drop physics', 'Force prediction game'];
      complexity = 'intermediate';
    }
    // Chemistry topics
    else if (topicLower.includes('molecular') || topicLower.includes('atom') || topicLower.includes('chemistry')) {
      suggestedLibraries = ['babylonjs', 'threejs'];
      visualizationConcepts = ['3D molecular structure', 'Atomic bonds', 'Electron clouds'];
      gameElements = ['Molecule building game', 'Chemical reaction puzzle'];
      complexity = 'intermediate';
    }
    // Space/astronomy topics
    else if (topicLower.includes('solar') || topicLower.includes('planet') || topicLower.includes('space')) {
      suggestedLibraries = ['threejs', 'babylonjs'];
      visualizationConcepts = ['Orbital mechanics', 'Scale comparison', 'Gravitational effects'];
      gameElements = ['Planet exploration', 'Orbit calculation challenge'];
      complexity = 'advanced';
    }
    // Biology topics
    else if (topicLower.includes('dna') || topicLower.includes('biology') || topicLower.includes('cell')) {
      suggestedLibraries = ['threejs', 'visjs'];
      visualizationConcepts = ['DNA helix structure', 'Cell division', 'Protein folding'];
      gameElements = ['Sequence matching game', 'Cell structure puzzle'];
      complexity = 'intermediate';
    }
    // Network/relationship topics
    else if (topicLower.includes('network') || topicLower.includes('connection') || topicLower.includes('relationship')) {
      suggestedLibraries = ['visjs', 'threejs'];
      visualizationConcepts = ['Node relationships', 'Network topology', 'Data flow'];
      gameElements = ['Connection puzzle', 'Network building game'];
      complexity = 'basic';
    }

    return {
      topic,
      suggestedLibraries,
      visualizationConcepts,
      complexity,
      gameElements
    };
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}

export const aiEngine = new AIEngine();
