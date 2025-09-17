# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Build & Run
```bash
# Development server with hot reload
npm run dev

# Production build (builds both client and server)
npm run build

# Production server
npm run start

# Type checking
npm run check
```

### Database Operations
```bash
# Push database schema changes (requires DATABASE_URL env var)
npm run db:push

# Generate database migrations
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate
```

### Ollama AI Setup
```bash
# Install Ollama (if not installed)
curl -fsSL https://ollama.ai/install.sh | sh

# Pull a model (e.g., phi3:mini or llama3.2)
ollama pull phi3:mini

# Run Ollama server (runs on localhost:11434)
ollama serve

# List available models
ollama list
```

## Architecture Overview

### Project Structure
This is a full-stack TypeScript application that generates interactive 3D visualizations using AI analysis:

- **Client**: React SPA with Vite bundling, located in `client/`
- **Server**: Express.js API server in `server/`
- **Shared**: Common schemas and types in `shared/`

### Key Architectural Patterns

**Full-Stack TypeScript Monorepo**
- Single repository with client, server, and shared code
- TypeScript path aliases: `@/*` for client src, `@shared/*` for shared code
- Vite handles client bundling with React, esbuild handles server bundling

**Storage Abstraction Layer**
- `IStorage` interface in `server/storage.ts` defines data operations
- Currently uses `MemStorage` (in-memory) but designed for easy database swap
- Ready for PostgreSQL via Drizzle ORM (schema defined in `shared/schema.ts`)

**AI-Powered Visualization Engine**
- Dual AI approach: WebLLM (client-side) with server-side fallback
- Topic analysis determines appropriate 3D visualization libraries
- Supports 6 visualization libraries: Three.js, Babylon.js, Matter.js, Phaser.js, Vis.js, A-Frame

**Component-Based 3D Rendering**
- Factory pattern for simulation generation in `client/src/components/simulations/`
- Each library has dedicated simulation component (e.g., `three-solar-system.tsx`, `babylon-molecules.tsx`)
- Unified control panel for animation speed, zoom, and playback across all visualizations

### Data Flow Architecture

1. **Topic Analysis**: User input → AI analysis (WebLLM or server fallback) → library selection
2. **Visualization Generation**: Selected library → simulation factory → 3D component rendering
3. **User Interaction**: Control panel → simulation state updates → real-time 3D manipulation

### Technology Stack Integration

**Frontend Stack**
- React 18 with TypeScript and Vite for development
- shadcn/ui + Radix UI for accessible components
- TailwindCSS with custom theme variables
- Wouter for routing, TanStack Query for server state
- Framer Motion for animations

**3D Graphics Libraries**
- Three.js: Primary 3D engine for interactive models and solar systems
- Babylon.js: Advanced PBR rendering for molecular structures
- Matter.js: 2D physics simulations with real-time collision detection
- Phaser.js: Game development for educational interactions
- Vis.js: Network topology and relationship mapping
- A-Frame: VR/AR experiences (when VR support needed)

**Backend & Database**
- Express.js with TypeScript for REST API
- Drizzle ORM with PostgreSQL schema (Neon serverless ready)
- Simple password hashing with SHA-256 (production should use bcrypt/argon2)
- Session-based authentication architecture prepared

### Development Environment Specifics

**Replit Integration**
- Contains Replit-specific Vite plugins for error overlay and cartographer
- `.replit` configuration for cloud development
- Automatic plugin loading in development mode only

**Build Process**
- Vite builds client to `dist/public/`
- esbuild bundles server to `dist/index.js`
- Production serves client assets through Express static middleware
- Development uses Vite dev server with Express API proxy

### AI Processing Architecture

The application uses two AI processing strategies:
1. **WebLLM (Primary)**: Phi-3.5-mini model running locally via WebGPU
2. **Server Fallback**: Lightweight pattern matching in `server/routes.ts`

Topic analysis returns:
- Suggested visualization libraries based on content
- Complexity level (basic/intermediate/advanced)
- Visualization concepts and game elements
- Preferred rendering approach

### File Aliases & Module Resolution

```typescript
// Vite aliases configured in vite.config.ts
"@/*" -> "client/src/*"
"@shared/*" -> "shared/*"
"@assets/*" -> "attached_assets/*"

// TypeScript path mapping in tsconfig.json matches Vite aliases
```

## Environment Variables

Required for production database:
```bash
DATABASE_URL=postgresql://...  # Required for Drizzle ORM
PORT=5000                      # Server port (default)
NODE_ENV=production           # Environment mode
```

## Development Guidelines

### Database Schema Changes
1. Modify schema in `shared/schema.ts`
2. Run `npm run db:push` to sync with database
3. Update storage interface in `server/storage.ts` if needed
4. Implement new methods in `MemStorage` class

### Adding New 3D Visualization Libraries
1. Install library via npm
2. Create new component in `client/src/components/simulations/`
3. Add library detection logic to AI analysis (both client and server)
4. Update library selector component to include new option
5. Ensure cleanup methods for proper component unmounting

### Authentication Implementation
- User schema already defined with username/password
- Basic routes implemented in `server/routes.ts`
- Storage interface supports user operations
- Session management can be added via express-session

### WebGPU and Performance Considerations
- WebGPU detection implemented for AI acceleration
- Fallback to WebAssembly when WebGPU unavailable
- Component lazy loading via dynamic imports for large 3D libraries
- Vite code splitting reduces initial bundle size

### Production Deployment
- Server handles both API routes (`/api/*`) and static client serving
- Single port deployment (default 5000)
- Database migration support via Drizzle Kit
- Environment-based configuration switching