import { useRef, useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { SimulationType } from '@/types/simulations';

interface EChartsVisualizationProps {
  topic: string;
  simulationData: SimulationType;
}

export default function EChartsVisualization({ topic, simulationData }: EChartsVisualizationProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [chartType, setChartType] = useState<'3d' | 'scatter' | 'graph'>('3d');

  useEffect(() => {
    setTimeout(() => setIsLoaded(true), 300);
  }, []);

  const get3DOption = () => {
    const data = [];
    for (let i = 0; i < 100; i++) {
      data.push([
        Math.random() * 10,
        Math.random() * 10,
        Math.random() * 10,
        Math.random() * 20 + 10,
      ]);
    }

    return {
      title: {
        text: topic,
        left: 'center',
        textStyle: {
          fontSize: 20,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        show: true,
      },
      grid3D: {
        boxWidth: 100,
        boxDepth: 100,
        boxHeight: 50,
        light: {
          main: {
            intensity: 1.2,
            shadow: true,
          },
          ambient: {
            intensity: 0.3,
          },
        },
      },
      xAxis3D: { name: 'X Axis', type: 'value' },
      yAxis3D: { name: 'Y Axis', type: 'value' },
      zAxis3D: { name: 'Z Axis', type: 'value' },
      series: [
        {
          type: 'scatter3D',
          data: data,
          symbolSize: (dataItem: number[]) => dataItem[3],
          itemStyle: {
            color: (params: any) => {
              const value = params.data[3];
              return `hsl(${value * 10}, 70%, 50%)`;
            },
            opacity: 0.8,
          },
          emphasis: {
            itemStyle: {
              color: '#fff',
              opacity: 1,
            },
          },
        },
      ],
    };
  };

  const getScatterOption = () => {
    const data1 = [];
    const data2 = [];
    for (let i = 0; i < 50; i++) {
      data1.push([Math.random() * 100, Math.random() * 100]);
      data2.push([Math.random() * 100 + 20, Math.random() * 100 + 20]);
    }

    return {
      title: {
        text: topic + ' - Scatter Analysis',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
      },
      xAxis: {
        type: 'value',
        name: 'Feature A',
      },
      yAxis: {
        type: 'value',
        name: 'Feature B',
      },
      series: [
        {
          name: 'Group 1',
          type: 'scatter',
          data: data1,
          symbolSize: 10,
          itemStyle: {
            color: '#5470c6',
          },
        },
        {
          name: 'Group 2',
          type: 'scatter',
          data: data2,
          symbolSize: 10,
          itemStyle: {
            color: '#91cc75',
          },
        },
      ],
    };
  };

  const getGraphOption = () => {
    const nodes = [];
    const links = [];
    const categories = [
      { name: 'Primary' },
      { name: 'Secondary' },
      { name: 'Tertiary' },
    ];

    // Generate nodes
    for (let i = 0; i < 20; i++) {
      nodes.push({
        id: i.toString(),
        name: `Node ${i}`,
        value: Math.random() * 50 + 10,
        category: i % 3,
        x: Math.random() * 100 - 50,
        y: Math.random() * 100 - 50,
      });
    }

    // Generate links
    for (let i = 0; i < 30; i++) {
      links.push({
        source: Math.floor(Math.random() * 20).toString(),
        target: Math.floor(Math.random() * 20).toString(),
      });
    }

    return {
      title: {
        text: topic + ' - Network',
        left: 'center',
      },
      tooltip: {},
      legend: {
        data: categories.map(c => c.name),
        bottom: 10,
      },
      animationDurationUpdate: 1500,
      animationEasingUpdate: 'quinticInOut',
      series: [
        {
          type: 'graph',
          layout: 'force',
          data: nodes,
          links: links,
          categories: categories,
          roam: true,
          label: {
            show: true,
            position: 'right',
          },
          force: {
            repulsion: 100,
          },
        },
      ],
    };
  };

  const getOption = () => {
    switch (chartType) {
      case '3d':
        return get3DOption();
      case 'scatter':
        return getScatterOption();
      case 'graph':
        return getGraphOption();
      default:
        return get3DOption();
    }
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading ECharts visualization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[600px] bg-gradient-to-br from-indigo-50 to-blue-100 relative">
      <ReactECharts
        option={getOption()}
        style={{ height: '100%', width: '100%' }}
        opts={{ renderer: 'canvas' }}
      />
      
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => setChartType('3d')}
          className={`px-3 py-1 rounded text-sm ${
            chartType === '3d' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'
          }`}
        >
          3D Plot
        </button>
        <button
          onClick={() => setChartType('scatter')}
          className={`px-3 py-1 rounded text-sm ${
            chartType === 'scatter' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'
          }`}
        >
          Scatter
        </button>
        <button
          onClick={() => setChartType('graph')}
          className={`px-3 py-1 rounded text-sm ${
            chartType === 'graph' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'
          }`}
        >
          Network
        </button>
      </div>
      
      <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-2 rounded text-xs">
        <p>ECharts • Interactive Data Visualization</p>
        <p>Drag to rotate (3D) • Scroll to zoom</p>
      </div>
    </div>
  );
}