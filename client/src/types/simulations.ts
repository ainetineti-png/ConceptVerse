export type LibraryType = 
  | "threejs" 
  | "babylonjs" 
  | "aframe" 
  | "visjs" 
  | "matterjs" 
  | "phaserjs"
  | "reactthree"
  | "zdog"
  | "cytoscape"
  | "echarts";

import { VisualizationParameters } from '@/lib/ai-engine';

export interface SimulationType {
  id: string;
  title: string;
  library: LibraryType;
  technology: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  complexity: "basic" | "intermediate" | "advanced";
  data?: any; // Simulation-specific data
  visualizationParams?: VisualizationParameters;
}

export interface SimulationConfig {
  enablePhysics?: boolean;
  enableWebGPU?: boolean;
  enableVR?: boolean;
  performance?: "low" | "medium" | "high";
  interactionMode?: "mouse" | "touch" | "vr";
}

export interface TopicAnalysis {
  topic: string;
  suggestedLibraries: LibraryType[];
  complexity: "basic" | "intermediate" | "advanced";
  concepts: string[];
  visualizationTypes: string[];
  interactionMethods: string[];
  gameElements: string[];
}
