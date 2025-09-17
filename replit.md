# VisualMind AI - Interactive 3D Visualization Platform

## Overview

VisualMind AI is a sophisticated web application that generates interactive 3D visualizations and simulations based on user-provided topics. The platform leverages artificial intelligence to analyze topics and create educational visualizations using multiple JavaScript libraries including Three.js, Babylon.js, Matter.js, Phaser.js, Vis.js, and A-Frame. Users can explore complex concepts through immersive 3D experiences with real-time physics simulations, molecular structures, solar systems, and network visualizations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built as a modern React single-page application using TypeScript and Vite for development and bundling. The UI framework combines shadcn/ui components with Radix UI primitives and Tailwind CSS for styling. The application uses Wouter for client-side routing and React Query (TanStack Query) for server state management. The architecture follows a component-based design with custom hooks for complex state logic.

### Backend Architecture  
The server uses Express.js with TypeScript running on Node.js. The application follows a modular structure with separate route handling and storage abstraction layers. The backend implements a storage interface pattern that currently uses in-memory storage but can be easily swapped for database implementations. The server handles API requests and serves the built React application in production.

### Database Integration
The system is configured to use Drizzle ORM with PostgreSQL through the Neon serverless adapter. Database schema is defined with user authentication support, including username/password fields. The Drizzle configuration points to PostgreSQL dialect with migrations stored in a dedicated directory. Currently, the application uses in-memory storage but can be migrated to PostgreSQL by updating the storage implementation.

### AI Processing Engine
The application integrates two AI processing approaches: WebLLM for local AI inference using the Phi-3.5-mini model, and Transformers.js as a fallback option. The AI engine analyzes user topics to suggest appropriate visualization libraries, determine complexity levels, and generate simulation concepts. WebGPU support is detected and utilized when available for enhanced performance.

### 3D Rendering and Visualization Libraries
The platform supports multiple visualization libraries:
- **Three.js**: Primary 3D graphics library for interactive models and solar system simulations
- **Babylon.js**: Advanced 3D engine with PBR rendering for molecular structure visualization
- **Matter.js**: 2D physics engine for real-time physics simulations
- **Phaser.js**: Game development framework for interactive educational games
- **Vis.js**: Network visualization library for relationship mapping
- **A-Frame**: VR/AR framework for immersive experiences

### Component Architecture
The visualization system uses a factory pattern to generate simulations based on topics. Each library has dedicated simulation components that handle initialization, rendering, and user interaction. The control panel provides unified controls for animation speed, zoom levels, and playback state across all visualization types.

### Performance Optimization
WebGPU detection and utilization for hardware acceleration when available. Fallback to WebAssembly for AI processing when WebGPU is not supported. Vite's hot module replacement and code splitting for development efficiency. Component lazy loading and dynamic imports for visualization libraries to reduce initial bundle size.

## External Dependencies

### AI and Machine Learning
- **@mlc-ai/web-llm**: Local AI inference using WebLLM for topic analysis and simulation generation
- **@xenova/transformers**: Fallback AI processing library for text classification and analysis

### 3D Graphics and Visualization
- **@babylonjs/core**: 3D rendering engine for advanced molecular and scientific visualizations
- **three**: Primary 3D graphics library for interactive 3D models and environments
- **matter-js**: 2D physics simulation engine for educational physics demonstrations
- **vis-network**: Network graph visualization for relationship and system mapping
- **phaser**: Game development framework for interactive educational content

### Database and Storage
- **@neondatabase/serverless**: PostgreSQL serverless database adapter for production data storage
- **drizzle-orm**: TypeScript ORM for database operations and schema management
- **drizzle-kit**: Database migration and schema generation tools

### UI and Styling Framework
- **@radix-ui/**: Comprehensive set of accessible UI primitives for dropdowns, dialogs, forms, and interactive components
- **tailwindcss**: Utility-first CSS framework for responsive design and theming
- **class-variance-authority**: Component variant management for design systems
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind CSS

### Development and Build Tools
- **vite**: Frontend build tool and development server with hot module replacement
- **@vitejs/plugin-react**: React support and JSX transformation for Vite
- **typescript**: Static type checking and enhanced development experience
- **@replit/vite-plugin-**: Replit-specific development plugins for error handling and debugging

### State Management and Networking
- **@tanstack/react-query**: Server state management, caching, and data synchronization
- **wouter**: Lightweight client-side routing library for single-page navigation
- **react-hook-form**: Form state management with validation support
- **@hookform/resolvers**: Validation schema integration for forms