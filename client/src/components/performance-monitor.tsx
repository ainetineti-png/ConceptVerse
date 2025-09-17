import { useState, useEffect } from 'react';

export default function PerformanceMonitor() {
  const [fps, setFps] = useState(0);
  const [memory, setMemory] = useState({ used: 0, total: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
      }
      
      animationId = requestAnimationFrame(measureFPS);
    };

    // Start FPS monitoring
    measureFPS();

    // Memory monitoring (if available)
    const memoryInterval = setInterval(() => {
      if ('memory' in performance) {
        const perfMemory = (performance as any).memory;
        setMemory({
          used: Math.round(perfMemory.usedJSHeapSize / 1048576), // Convert to MB
          total: Math.round(perfMemory.jsHeapSizeLimit / 1048576)
        });
      }
    }, 2000);

    // Keyboard shortcut to toggle visibility (Ctrl+Shift+P)
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        setIsVisible(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(memoryInterval);
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsVisible(true)}
          className="w-8 h-8 bg-muted/80 hover:bg-muted rounded-full flex items-center justify-center text-xs"
          title="Show Performance Monitor (Ctrl+Shift+P)"
        >
          <i className="fas fa-tachometer-alt text-muted-foreground"></i>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-background/95 backdrop-blur border border-border rounded-lg p-3 shadow-lg">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold text-muted-foreground">Performance</h4>
        <button
          onClick={() => setIsVisible(false)}
          className="w-4 h-4 hover:bg-muted rounded flex items-center justify-center"
        >
          <i className="fas fa-times text-xs text-muted-foreground"></i>
        </button>
      </div>
      
      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">FPS:</span>
          <span className={`font-mono ${fps >= 30 ? 'text-green-500' : fps >= 20 ? 'text-yellow-500' : 'text-red-500'}`}>
            {fps}
          </span>
        </div>
        
        {'memory' in performance && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Memory:</span>
            <span className="font-mono text-foreground">
              {memory.used}MB
            </span>
          </div>
        )}
        
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Libraries:</span>
          <span className="font-mono text-foreground">10</span>
        </div>
      </div>
      
      <div className="mt-2 pt-2 border-t border-border">
        <div className="text-xs text-muted-foreground">
          Press Ctrl+Shift+P to toggle
        </div>
      </div>
    </div>
  );
}