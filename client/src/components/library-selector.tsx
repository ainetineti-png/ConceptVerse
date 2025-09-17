import { LibraryType } from "@/types/simulations";

interface LibrarySelectorProps {
  selectedLibrary: LibraryType;
  onLibraryChange: (library: LibraryType) => void;
}

const LIBRARIES = [
  { id: "threejs" as LibraryType, name: "Three.js", icon: "fa-cube", description: "3D Graphics & Models" },
  { id: "babylonjs" as LibraryType, name: "Babylon.js", icon: "fa-gamepad", description: "Advanced 3D Engine" },
  { id: "reactthree" as LibraryType, name: "R3F", icon: "fa-atom", description: "React 3D Components" },
  { id: "aframe" as LibraryType, name: "A-Frame", icon: "fa-vr-cardboard", description: "VR/AR Experiences" },
  { id: "matterjs" as LibraryType, name: "Matter.js", icon: "fa-magnet", description: "2D Physics Engine" },
  { id: "phaserjs" as LibraryType, name: "Phaser.js", icon: "fa-puzzle-piece", description: "Educational Games" },
  { id: "visjs" as LibraryType, name: "Vis.js", icon: "fa-project-diagram", description: "Network Graphs" },
  { id: "cytoscape" as LibraryType, name: "Cytoscape", icon: "fa-sitemap", description: "Complex Networks" },
  { id: "echarts" as LibraryType, name: "ECharts", icon: "fa-chart-line", description: "Data Visualization" },
  { id: "zdog" as LibraryType, name: "Zdog", icon: "fa-shapes", description: "Flat 3D Design" }
];

export default function LibrarySelector({ selectedLibrary, onLibraryChange }: LibrarySelectorProps) {
  return (
    <div className="p-6 border-b border-border">
      <h3 className="text-lg font-semibold mb-4">Visualization Libraries</h3>
      <div className="grid grid-cols-2 gap-2">
        {LIBRARIES.map((library) => (
          <button
            key={library.id}
            onClick={() => onLibraryChange(library.id)}
            className={`library-tab px-3 py-2 text-sm rounded-md transition-all border ${
              selectedLibrary === library.id
                ? 'bg-accent/10 text-accent border-accent/20 active'
                : 'hover:bg-muted/50 text-muted-foreground border-transparent'
            }`}
            data-testid={`library-${library.id}`}
          >
            <i className={`fas ${library.icon} mr-1`}></i>
            <div className="text-left">
              <div className="font-medium">{library.name}</div>
              <div className="text-xs opacity-75">{library.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
