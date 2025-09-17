// Type declarations for libraries without TypeScript definitions

declare module 'cytoscape-cose-bilkent' {
  const coseBilkent: any;
  export default coseBilkent;
}

declare module 'zdog' {
  export class Illustration {
    constructor(options: any);
    updateRenderGraph(): void;
    rotate: { x: number; y: number; z: number };
  }
  
  export class Shape {
    constructor(options: any);
  }
  
  export class Box {
    constructor(options: any);
  }
  
  export class Ellipse {
    constructor(options: any);
  }
  
  export const TAU: number;
}