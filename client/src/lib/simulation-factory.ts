import { SimulationType, LibraryType } from "@/types/simulations";
import { VisualizationParameters } from "@/lib/ai-engine";

class SimulationFactory {
  generateSimulations(
    topic: string, 
    libraries?: LibraryType[], 
    visualizationParams?: VisualizationParameters
  ): SimulationType[] {
    const topicLower = topic.toLowerCase();
    const simulations: SimulationType[] = [];

    // If AI suggested libraries, use those; otherwise, fallback to keyword logic
    const libs = libraries && libraries.length > 0 ? libraries : this.getDefaultLibraries(topicLower);

    for (const lib of libs) {
      const simulation = this.createSimulation(lib, topic, topicLower, visualizationParams);
      if (simulation) {
        simulations.push(simulation);
      }
    }

    // Always return at least one simulation
    if (simulations.length === 0) {
      simulations.push(this.createSimulation("threejs", topic, topicLower, visualizationParams)!);
    }
    return simulations.slice(0, 4); // Return up to 4 simulations
  }

  private getDefaultLibraries(topicLower: string): LibraryType[] {
    // Intelligent library selection based on topic keywords
    if (topicLower.includes('molecule') || topicLower.includes('atom') || topicLower.includes('chemistry')) {
      return ['babylonjs', 'reactthree', 'threejs'];
    } else if (topicLower.includes('physics') || topicLower.includes('force') || topicLower.includes('motion')) {
      return ['matterjs', 'threejs', 'phaserjs'];
    } else if (topicLower.includes('network') || topicLower.includes('graph') || topicLower.includes('connection')) {
      return ['cytoscape', 'visjs', 'echarts'];
    } else if (topicLower.includes('data') || topicLower.includes('chart') || topicLower.includes('statistic')) {
      return ['echarts', 'visjs', 'threejs'];
    } else if (topicLower.includes('game') || topicLower.includes('interactive')) {
      return ['phaserjs', 'reactthree', 'zdog'];
    } else if (topicLower.includes('vr') || topicLower.includes('ar') || topicLower.includes('immersive')) {
      return ['aframe', 'babylonjs', 'threejs'];
    } else if (topicLower.includes('illustration') || topicLower.includes('simple') || topicLower.includes('basic')) {
      return ['zdog', 'threejs', 'echarts'];
    }
    return ['threejs', 'phaserjs', 'echarts'];
  }

  private createSimulation(
    lib: LibraryType, 
    topic: string, 
    topicLower: string, 
    visualizationParams?: VisualizationParameters
  ): SimulationType | null {
    const timestamp = Date.now();
    
    switch (lib) {
      case "threejs":
        return {
          id: `threejs-${timestamp}`,
          title: "3D Interactive Model",
          library: "threejs",
          technology: "WebGL",
          description: `Explore ${topic} in an interactive 3D environment with camera controls`,
          category: "Interactive 3D",
          icon: "fa-cube",
          color: "text-accent",
          complexity: "intermediate",
          visualizationParams
        };
      
      case "babylonjs":
        return {
          id: `babylonjs-${timestamp}`,
          title: "Advanced 3D Visualization",
          library: "babylonjs",
          technology: "PBR Rendering",
          description: `High-quality rendering of ${topic} with realistic materials and lighting`,
          category: "Advanced 3D",
          icon: "fa-atom",
          color: "text-primary",
          complexity: "advanced",
          visualizationParams
        };
      
      case "reactthree":
        return {
          id: `reactthree-${timestamp}`,
          title: "React 3D Components",
          library: "reactthree",
          technology: "React Three Fiber",
          description: `Modular 3D components for ${topic} with declarative React syntax`,
          category: "React 3D",
          icon: "fa-atom",
          color: "text-chart-1",
          complexity: "intermediate",
          visualizationParams
        };
      
      case "matterjs":
        return {
          id: `matterjs-${timestamp}`,
          title: "Physics Simulation",
          library: "matterjs",
          technology: "2D Physics",
          description: `Simulate real-world physics for ${topic} with interactive forces`,
          category: "Physics",
          icon: "fa-magnet",
          color: "text-chart-2",
          complexity: "intermediate",
          visualizationParams
        };
      
      case "visjs":
        return {
          id: `visjs-${timestamp}`,
          title: "Network Graph",
          library: "visjs",
          technology: "Graph Theory",
          description: `Visualize relationships and connections in ${topic}`,
          category: "Network",
          icon: "fa-project-diagram",
          color: "text-chart-3",
          complexity: "basic",
          visualizationParams
        };
      
      case "cytoscape":
        return {
          id: `cytoscape-${timestamp}`,
          title: "Complex Network Analysis",
          library: "cytoscape",
          technology: "Advanced Graphs",
          description: `Analyze complex relationships in ${topic} with advanced layouts`,
          category: "Complex Networks",
          icon: "fa-sitemap",
          color: "text-chart-5",
          complexity: "advanced",
          visualizationParams
        };
      
      case "echarts":
        return {
          id: `echarts-${timestamp}`,
          title: "Data Visualization",
          library: "echarts",
          technology: "Charts & 3D Plots",
          description: `Interactive data visualization and charts for ${topic}`,
          category: "Data Viz",
          icon: "fa-chart-line",
          color: "text-secondary",
          complexity: "basic",
          visualizationParams
        };
      
      case "phaserjs":
        return {
          id: `phaserjs-${timestamp}`,
          title: "Educational Game",
          library: "phaserjs",
          technology: "Game Engine",
          description: `Learn ${topic} through interactive gameplay and challenges`,
          category: "Game",
          icon: "fa-gamepad",
          color: "text-chart-4",
          complexity: "basic",
          visualizationParams
        };
      
      case "zdog":
        return {
          id: `zdog-${timestamp}`,
          title: "3D Illustration",
          library: "zdog",
          technology: "Flat 3D Design",
          description: `Simple, playful 3D illustration of ${topic}`,
          category: "Illustration",
          icon: "fa-shapes",
          color: "text-destructive",
          complexity: "basic",
          visualizationParams
        };
      
      case "aframe":
        return {
          id: `aframe-${timestamp}`,
          title: "VR/AR Experience",
          library: "aframe",
          technology: "WebXR",
          description: `Experience ${topic} in virtual or augmented reality`,
          category: "VR/AR",
          icon: "fa-vr-cardboard",
          color: "text-accent",
          complexity: "advanced",
          visualizationParams
        };
      
      default:
        return null;
    }
  }
}

export const simulationFactory = new SimulationFactory();
