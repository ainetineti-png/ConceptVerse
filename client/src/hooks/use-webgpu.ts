import { useState, useEffect, useCallback } from "react";

export function useWebGPU() {
  const [isWebGPUSupported, setIsWebGPUSupported] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [adapter, setAdapter] = useState<GPUAdapter | null>(null);
  const [device, setDevice] = useState<GPUDevice | null>(null);

  const checkWebGPUSupport = useCallback(() => {
    return 'gpu' in navigator && navigator.gpu !== undefined;
  }, []);

  const initializeWebGPU = useCallback(async () => {
    if (!checkWebGPUSupport()) {
      console.log("WebGPU not supported, falling back to WebAssembly");
      setIsWebGPUSupported(false);
      return false;
    }

    try {
      const gpuAdapter = await navigator.gpu!.requestAdapter({
        powerPreference: 'high-performance'
      });

      if (!gpuAdapter) {
        console.log("WebGPU adapter not available");
        setIsWebGPUSupported(false);
        return false;
      }

      const requiredFeatures: GPUFeatureName[] = [];
      
      // Check for f16 support (better performance)
      if (gpuAdapter.features.has('shader-f16')) {
        requiredFeatures.push('shader-f16');
      }

      const gpuDevice = await gpuAdapter.requestDevice({
        requiredFeatures,
        requiredLimits: {
          maxBufferSize: gpuAdapter.limits.maxBufferSize,
          maxComputeWorkgroupStorageSize: gpuAdapter.limits.maxComputeWorkgroupStorageSize,
        }
      });

      setAdapter(gpuAdapter);
      setDevice(gpuDevice);
      setIsWebGPUSupported(true);
      setIsInitialized(true);

      console.log("WebGPU initialized successfully");
      console.log("Features:", Array.from(gpuAdapter.features));
      
      return true;
    } catch (error) {
      console.error("WebGPU initialization failed:", error);
      setIsWebGPUSupported(false);
      return false;
    }
  }, [checkWebGPUSupport]);

  useEffect(() => {
    const support = checkWebGPUSupport();
    setIsWebGPUSupported(support);

    if (support) {
      // Auto-initialize on mount
      initializeWebGPU();
    }
  }, [checkWebGPUSupport, initializeWebGPU]);

  const getPerformanceInfo = useCallback(() => {
    if (!adapter) return null;

    return {
      vendor: adapter.info?.vendor || 'Unknown',
      architecture: adapter.info?.architecture || 'Unknown',
      maxBufferSize: adapter.limits.maxBufferSize,
      maxComputeWorkgroups: adapter.limits.maxComputeWorkgroupsPerDimension,
      features: Array.from(adapter.features)
    };
  }, [adapter]);

  return {
    isWebGPUSupported,
    isInitialized,
    adapter,
    device,
    initializeWebGPU,
    getPerformanceInfo
  };
}
