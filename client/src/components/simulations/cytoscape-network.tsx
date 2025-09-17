import { useRef, useEffect, useState } from 'react';
import cytoscape from 'cytoscape';
import coseBilkent from 'cytoscape-cose-bilkent';
import { SimulationType } from '@/types/simulations';

// Register the layout
cytoscape.use(coseBilkent);

interface CytoscapeNetworkProps {
  topic: string;
  simulationData: SimulationType;
}

export default function CytoscapeNetwork({ topic, simulationData }: CytoscapeNetworkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const cyRef = useRef<cytoscape.Core | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create sample network data based on topic
    const nodes = [
      { data: { id: 'center', label: topic } },
      { data: { id: 'concept1', label: 'Concept 1' } },
      { data: { id: 'concept2', label: 'Concept 2' } },
      { data: { id: 'concept3', label: 'Concept 3' } },
      { data: { id: 'detail1', label: 'Detail A' } },
      { data: { id: 'detail2', label: 'Detail B' } },
      { data: { id: 'detail3', label: 'Detail C' } },
      { data: { id: 'detail4', label: 'Detail D' } },
    ];

    const edges = [
      { data: { source: 'center', target: 'concept1' } },
      { data: { source: 'center', target: 'concept2' } },
      { data: { source: 'center', target: 'concept3' } },
      { data: { source: 'concept1', target: 'detail1' } },
      { data: { source: 'concept1', target: 'detail2' } },
      { data: { source: 'concept2', target: 'detail3' } },
      { data: { source: 'concept3', target: 'detail4' } },
      { data: { source: 'concept2', target: 'concept3' } },
    ];

    // Initialize Cytoscape
    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: [...nodes, ...edges],
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#6366f1',
            'label': 'data(label)',
            'text-valign': 'center',
            'text-halign': 'center',
            'color': '#fff',
            'text-outline-width': 2,
            'text-outline-color': '#6366f1',
            'font-size': '12px',
            'width': 'label',
            'height': 'label',
            'padding': '10px',
          },
        },
        {
          selector: 'node[id = "center"]',
          style: {
            'background-color': '#ec4899',
            'width': '80px',
            'height': '80px',
            'font-size': '16px',
            'font-weight': 'bold',
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#94a3b8',
            'target-arrow-color': '#94a3b8',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
          },
        },
        {
          selector: 'node:selected',
          style: {
            'background-color': '#10b981',
            'border-width': 3,
            'border-color': '#059669',
          },
        },
      ],
      layout: {
        name: 'cose-bilkent',
        animate: true,
        animationDuration: 1000,
        fit: true,
        padding: 50,
        nodeRepulsion: 4500,
        idealEdgeLength: 100,
        edgeElasticity: 0.45,
        nestingFactor: 0.1,
        gravity: 0.25,
        numIter: 2500,
        tile: true,
      } as any,
    });

    // Add interactivity
    cyRef.current.on('tap', 'node', function(evt) {
      const node = evt.target;
      console.log('Tapped node:', node.id());
      
      // Highlight connected nodes
      const neighborhood = node.neighborhood().add(node);
      cyRef.current?.elements().addClass('faded');
      neighborhood.removeClass('faded');
    });

    cyRef.current.on('tap', function(evt) {
      if (evt.target === cyRef.current) {
        cyRef.current?.elements().removeClass('faded');
      }
    });

    setIsLoaded(true);

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
      }
    };
  }, [topic]);

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading Cytoscape network...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[600px] bg-gradient-to-br from-blue-50 to-purple-50 relative">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-white/90 px-4 py-2 rounded-lg shadow">
        <h3 className="text-lg font-bold text-gray-800">{topic}</h3>
        <p className="text-sm text-gray-600">Complex Network Analysis</p>
      </div>
      <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-2 rounded text-xs">
        <p>Click nodes to highlight connections</p>
        <p>Drag to pan • Scroll to zoom</p>
      </div>
    </div>
  );
}