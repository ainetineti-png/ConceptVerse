import { LibraryType } from "@/types/simulations";

interface LibrarySelectorProps {
  selectedLibrary: LibraryType;
  onLibraryChange: (library: LibraryType) => void;
}

const LIBRARIES = [
  { id: "threejs" as LibraryType, name: "Three.js", icon: "fa-cube", description: "3D Graphics" },
  { id: "babylonjs" as LibraryType, name: "Babylon.js", icon: "fa-gamepad", description: "Game Engine" },
  { id: "aframe" as LibraryType, name: "A-Frame", icon: "fa-vr-cardboard", description: "VR/AR" },
  { id: "visjs" as LibraryType, name: "Vis.js", icon: "fa-chart-network", description: "Networks" },
  { id: "matterjs" as LibraryType, name: "Matter.js", icon: "fa-physics", description: "Physics" },
  { id: "phaserjs" as LibraryType, name: "Phaser.js", icon: "fa-puzzle-piece", description: "Games" }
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
