import { useEffect, useRef } from "react";
import { SimulationType } from "@/types/simulations";

interface VisNetworkProps {
  topic: string;
  simulationData: SimulationType;
}

export default function VisNetwork({ topic, simulationData }: VisNetworkProps) {
  const networkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!networkRef.current) return;

    const initVisNetwork = async () => {
      try {
        const vis = await import('vis-network/standalone');

        // Create sample data based on topic
        const nodes = new vis.DataSet([
          { id: 1, label: 'Main Topic\n' + topic, color: '#6366f1', font: { color: 'white' } },
          { id: 2, label: 'Concept A', color: '#10b981' },
          { id: 3, label: 'Concept B', color: '#f59e0b' },
          { id: 4, label: 'Concept C', color: '#ef4444' },
          { id: 5, label: 'Sub-concept A1', color: '#8b5cf6' },
          { id: 6, label: 'Sub-concept A2', color: '#8b5cf6' },
          { id: 7, label: 'Sub-concept B1', color: '#06b6d4' },
          { id: 8, label: 'Related Topic', color: '#f97316' },
        ]);

        const edges = new vis.DataSet([
          { from: 1, to: 2, label: 'relates to' },
          { from: 1, to: 3, label: 'includes' },
          { from: 1, to: 4, label: 'connects' },
          { from: 2, to: 5, label: 'contains' },
          { from: 2, to: 6, label: 'involves' },
          { from: 3, to: 7, label: 'leads to' },
          { from: 4, to: 8, label: 'similar to' },
          { from: 5, to: 7, label: 'interacts' }
        ] as any);

        const data = { nodes, edges };

        const options = {
          nodes: {
            shape: 'dot',
            size: 30,
            font: {
              size: 12,
              color: '#ffffff'
            },
            borderWidth: 2,
            shadow: true
          },
          edges: {
            width: 2,
            color: { color: '#848484', highlight: '#848484', hover: '#848484' },
            arrows: { to: { enabled: true, scaleFactor: 1, type: 'arrow' } },
            font: { color: '#ffffff', size: 10 },
            smooth: { enabled: true, type: 'continuous', roundness: 0.5 }
          },
          physics: {
            stabilization: { iterations: 100 },
            barnesHut: {
              gravitationalConstant: -8000,
              springConstant: 0.001,
              springLength: 200
            }
          },
          interaction: {
            hover: true,
            tooltipDelay: 200,
            hideEdgesOnDrag: false,
            hideNodesOnDrag: false
          }
        };

        const network = new vis.Network(networkRef.current!, data as any, options);

        // Add click events
        network.on('click', (params) => {
          if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            const node = nodes.get(nodeId);
            console.log('Clicked node:', node);
          }
        });

        return () => {
          network.destroy();
        };
      } catch (error) {
        console.error("Failed to load Vis.js:", error);
        if (networkRef.current) {
          networkRef.current.innerHTML = `
            <div class="flex items-center justify-center h-full bg-card rounded-lg">
              <div class="text-center">
                <h3 class="text-lg font-semibold mb-2">Concept Network</h3>
                <p class="text-muted-foreground">Interactive concept mapping for: ${topic}</p>
                <p class="text-sm text-muted-foreground mt-2">Loading Vis.js...</p>
              </div>
            </div>
          `;
        }
      }
    };

    initVisNetwork();

    return () => {
      if (networkRef.current) {
        networkRef.current.innerHTML = '';
      }
    };
  }, [topic, simulationData]);

  return (
    <div 
      ref={networkRef} 
      className="w-full h-full"
      data-testid="vis-network"
    />
  );
}
