import { LibraryType } from "@/types/simulations";

export interface AIProcessingResult {
  topic: string;
  suggestedLibraries: LibraryType[];
  visualizationConcepts: string[];
  complexity: 'basic' | 'intermediate' | 'advanced';
  gameElements: string[];
  educationalContent?: string;
  codeSnippets?: { [key: string]: string };
}

class AIEngine {
  private isInitialized = false;
  private ollamaBaseUrl = 'http://localhost:11434';
  private modelName = 'phi3:mini'; // Default model, can be changed
  private triedInitialization = false;

  async initialize(): Promise<boolean> {
    if (this.triedInitialization) return this.isInitialized;
    this.triedInitialization = true;
    
    try {
      // Check if Ollama is available
      const response = await fetch(`${this.ollamaBaseUrl}/api/tags`);
      if (response.ok) {
        const models = await response.json();
        console.log('Available Ollama models:', models.models?.map((m: any) => m.name));
        
        // Try to find a suitable model
        const availableModels = models.models?.map((m: any) => m.name) || [];
        if (availableModels.includes('phi3:mini')) {
          this.modelName = 'phi3:mini';
        } else if (availableModels.includes('llama3.2:1b')) {
          this.modelName = 'llama3.2:1b';
        } else if (availableModels.includes('llama3.2:3b')) {
          this.modelName = 'llama3.2:3b';
        } else if (availableModels.length > 0) {
          this.modelName = availableModels[0];
        }
        
        console.log(`Using Ollama model: ${this.modelName}`);
        this.isInitialized = true;
        return true;
      }
    } catch (error) {
      console.warn("Ollama not available at localhost:11434, falling back to server analysis");
    }
    
    return false;
  }

  async processTopicWithAI(topic: string): Promise<AIProcessingResult> {
    if (!this.isInitialized) {
      // attempt initialization lazily
      await this.initialize();
    }

    // If still not initialized, try server offline rule-based endpoint
    if (!this.isInitialized) {
      const serverResult = await this.serverAnalyze(topic).catch(() => undefined);
      if (serverResult) return serverResult;
      // final safety fallback
      return this.getFallbackAnalysis(topic);
    }

    try {
      // Use Ollama API for advanced topic analysis
      const prompt = this.buildAdvancedPrompt(topic);
      
      const response = await fetch(`${this.ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.modelName,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 1000,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiResponse = data.response;
        
        // Try to parse JSON from the response
        try {
          const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return this.enhanceAIResult(topic, parsed);
          }
        } catch (parseError) {
          console.warn('Failed to parse AI JSON response, using fallback', parseError);
        }
        
        // If JSON parsing fails, extract information from text
        return this.extractFromTextResponse(topic, aiResponse);
      }
    } catch (error) {
      console.error("Ollama processing error, attempting server fallback:", error);
      const serverResult = await this.serverAnalyze(topic).catch(() => undefined);
      if (serverResult) return serverResult;
    }
    
    return this.getFallbackAnalysis(topic);
  }

  private buildAdvancedPrompt(topic: string): string {
    return `You are an educational technology expert. Analyze the topic "${topic}" and provide a comprehensive response for creating interactive visualizations.

Respond with a JSON object containing:
{
  "suggestedLibraries": ["library1", "library2"],
  "visualizationConcepts": ["concept1", "concept2", "concept3"],
  "complexity": "basic|intermediate|advanced",
  "gameElements": ["element1", "element2"],
  "educationalContent": "Detailed explanation of the topic"
}

Available libraries:
- "threejs": 3D graphics, interactive models, camera controls
- "babylonjs": Advanced 3D rendering, VR/AR, physics
- "matterjs": 2D physics simulations, collisions, forces
- "phaserjs": 2D games, educational interactions
- "visjs": Network graphs, relationships, data visualization  
- "aframe": VR/AR experiences, immersive learning
- "reactthree": React-based 3D components
- "zdog": Simple 3D illustrations, flat design
- "cytoscape": Complex networks, biological systems
- "echarts": Charts, data visualization, 3D plots

Consider the educational value, complexity, and best visualization approach for the topic.`;
  }

  private enhanceAIResult(topic: string, parsed: any): AIProcessingResult {
    return {
      topic,
      suggestedLibraries: parsed.suggestedLibraries || ['threejs'],
      visualizationConcepts: parsed.visualizationConcepts || [],
      complexity: parsed.complexity || 'basic',
      gameElements: parsed.gameElements || [],
      educationalContent: parsed.educationalContent || '',
      codeSnippets: parsed.codeSnippets || {}
    };
  }

  private extractFromTextResponse(topic: string, response: string): AIProcessingResult {
    // Extract libraries mentioned in the response
    const libraryKeywords = {
      'threejs': ['three.js', 'threejs', '3d', 'webgl'],
      'babylonjs': ['babylon.js', 'babylonjs', 'pbr', 'advanced'],
      'matterjs': ['matter.js', 'matterjs', 'physics', '2d physics'],
      'phaserjs': ['phaser.js', 'phaserjs', 'game', 'educational game'],
      'visjs': ['vis.js', 'visjs', 'network', 'graph'],
      'aframe': ['a-frame', 'aframe', 'vr', 'ar', 'webxr'],
      'reactthree': ['react three', 'reactthree', 'r3f'],
      'zdog': ['zdog', 'flat design', 'illustration'],
      'cytoscape': ['cytoscape', 'biological network', 'complex network'],
      'echarts': ['echarts', 'charts', 'data visualization']
    };

    const suggestedLibraries: LibraryType[] = [];
    const responseLower = response.toLowerCase();
    
    for (const [lib, keywords] of Object.entries(libraryKeywords)) {
      if (keywords.some(keyword => responseLower.includes(keyword))) {
        suggestedLibraries.push(lib as LibraryType);
      }
    }

    // Default to threejs if nothing found
    if (suggestedLibraries.length === 0) {
      suggestedLibraries.push('threejs');
    }

    // Extract complexity
    let complexity: 'basic' | 'intermediate' | 'advanced' = 'basic';
    if (responseLower.includes('advanced') || responseLower.includes('complex')) {
      complexity = 'advanced';
    } else if (responseLower.includes('intermediate') || responseLower.includes('moderate')) {
      complexity = 'intermediate';
    }

    return {
      topic,
      suggestedLibraries,
      visualizationConcepts: this.extractConcepts(response),
      complexity,
      gameElements: this.extractGameElements(response),
      educationalContent: response.substring(0, 500) + '...',
    };
  }

  private extractConcepts(response: string): string[] {
    const concepts: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('visualization') || line.includes('concept') || line.includes('idea')) {
        concepts.push(line.trim().replace(/^[*-]\s*/, ''));
      }
    }
    
    return concepts.slice(0, 5);
  }

  private extractGameElements(response: string): string[] {
    const elements: string[] = [];
    const gameKeywords = ['interact', 'drag', 'click', 'puzzle', 'challenge', 'game', 'quiz', 'simulation'];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (gameKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
        elements.push(line.trim().replace(/^[*-]\s*/, ''));
      }
    }
    
    return elements.slice(0, 3);
  }

  private async serverAnalyze(topic: string): Promise<AIProcessingResult> {
    // Use relative path so same origin works in dev/prod
    const resp = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic })
    });
    if (!resp.ok) throw new Error('Server analyze failed');
    return resp.json();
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
