import { SimulationType, LibraryType } from "@/types/simulations";

class SimulationFactory {
  generateSimulations(topic: string): SimulationType[] {
    const topicLower = topic.toLowerCase();
    const simulations: SimulationType[] = [];

    // Always include a Three.js simulation
    simulations.push({
      id: `threejs-${Date.now()}`,
      title: "3D Interactive Model",
      library: "threejs",
      technology: "WebGL",
      description: `Explore ${topic} in an interactive 3D environment with camera controls`,
      category: "Interactive",
      icon: "fa-cube",
      color: "text-accent",
      complexity: "intermediate"
    });

    // Add specific simulations based on topic
    if (topicLower.includes('molecular') || topicLower.includes('atom') || topicLower.includes('chemistry')) {
      simulations.push({
        id: `babylonjs-${Date.now()}`,
        title: "Molecular Structure Viewer",
        library: "babylonjs",
        technology: "PBR Rendering",
        description: "Examine atomic bonds and molecular interactions in detail",
        category: "Chemistry",
        icon: "fa-atom",
        color: "text-primary",
        complexity: "advanced"
      });
    }

    if (topicLower.includes('physics') || topicLower.includes('force') || topicLower.includes('motion')) {
      simulations.push({
        id: `matterjs-${Date.now()}`,
        title: "Physics Simulation",
        library: "matterjs",
        technology: "2D Physics",
        description: "Simulate real-world physics with interactive objects and forces",
        category: "Physics",
        icon: "fa-magnet",
        color: "text-chart-2",
        complexity: "intermediate"
      });
    }

    if (topicLower.includes('network') || topicLower.includes('connection') || topicLower.includes('system')) {
      simulations.push({
        id: `visjs-${Date.now()}`,
        title: "Concept Network",
        library: "visjs",
        technology: "Graph Theory",
        description: "Visualize relationships and connections in an interactive network",
        category: "Network",
        icon: "fa-chart-network",
        color: "text-chart-3",
        complexity: "basic"
      });
    }

    // Always add a game-based learning simulation
    simulations.push({
      id: `phaserjs-${Date.now()}`,
      title: "Educational Game",
      library: "phaserjs",
      technology: "Game Engine",
      description: `Learn ${topic} through interactive gameplay and challenges`,
      category: "Game",
      icon: "fa-gamepad",
      color: "text-chart-4",
      complexity: "basic"
    });

    return simulations.slice(0, 3); // Return max 3 simulations
  }
}

export const simulationFactory = new SimulationFactory();
