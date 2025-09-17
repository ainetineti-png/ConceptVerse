# ConceptVerse Testing Guide

## 🚀 Quick Start Testing

### 1. Prerequisites Check
```bash
# Check Node.js version (should be 18+)
node --version

# Check npm version
npm --version

# Check if Ollama is installed
ollama --version
```

### 2. Setup Ollama (Required for AI features)

#### Windows Installation:
1. Download Ollama from https://ollama.com/download/windows
2. Install the executable
3. Open a new terminal and run:
```bash
# Start Ollama service
ollama serve

# In another terminal, pull a model (choose one):
ollama pull phi3:mini        # Smallest, fastest (2GB)
ollama pull llama3.2:1b      # Small, good quality (1.3GB)
ollama pull llama3.2:3b      # Better quality (2GB)
ollama pull mistral:7b       # Best quality (4GB)

# Verify model is installed
ollama list
```

### 3. Start the Application
```bash
# Install dependencies if not already done
npm install

# Start development server
npm run dev
```

Open browser at: http://localhost:5000

## 📋 Test Cases

### Basic Functionality Tests

#### Test 1: AI Connection
1. Open the app
2. Check top-right corner for "Ollama AI" status
   - ✅ Should show "Connected" if Ollama is running
   - ❌ Shows "Offline" if Ollama is not running

#### Test 2: Topic Input & Processing
Try these topics one by one:
1. **"Solar System"** → Should suggest Three.js, Babylon.js
2. **"DNA Structure"** → Should suggest Babylon.js, React Three Fiber
3. **"Network Analysis"** → Should suggest Cytoscape, Vis.js
4. **"Physics Simulation"** → Should suggest Matter.js, Phaser.js
5. **"Data Visualization"** → Should suggest ECharts, Vis.js

#### Test 3: Visualization Libraries
Click each library in the selector and verify it loads:
- [ ] Three.js - 3D Graphics
- [ ] Babylon.js - Advanced 3D
- [ ] React Three Fiber - React 3D
- [ ] Matter.js - Physics
- [ ] Phaser.js - Games
- [ ] Vis.js - Networks
- [ ] Cytoscape - Complex Networks
- [ ] ECharts - Data Viz
- [ ] Zdog - Flat 3D
- [ ] A-Frame - VR/AR

#### Test 4: Interaction Tests
For each visualization:
1. **Drag** to rotate/pan
2. **Scroll** to zoom
3. **Click** elements for interaction
4. Check **performance indicator** (bottom-left)

### Advanced Testing

#### Test 5: Multiple Visualizations
1. Enter a topic
2. Wait for simulations to generate
3. Click different simulation cards
4. Verify smooth switching

#### Test 6: Control Panel
1. Adjust **Animation Speed** slider
2. Adjust **Zoom Level** slider
3. Click **Play/Pause** button
4. Click **Reset** button

#### Test 7: Performance Testing
1. Open DevTools (F12)
2. Go to Performance tab
3. Start recording
4. Switch between visualizations
5. Stop recording and check:
   - FPS should be 30-60
   - No memory leaks
   - Smooth transitions

## 🐛 Common Issues & Solutions

### Issue 1: "Ollama AI Offline"
**Solution:**
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# If not, start it:
ollama serve
```

### Issue 2: Visualization Not Loading
**Solution:**
1. Check browser console for errors (F12)
2. Try refreshing the page
3. Clear browser cache (Ctrl+Shift+Delete)

### Issue 3: Slow Performance
**Solution:**
1. Close other browser tabs
2. Check if WebGPU is supported:
```javascript
// In browser console
navigator.gpu ? "WebGPU Supported" : "WebGPU Not Supported"
```

### Issue 4: Build Errors
**Solution:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Clear cache
npm cache clean --force
```

## 🔍 Browser Compatibility Testing

Test in these browsers:
- [ ] **Chrome 90+** (Best support)
- [ ] **Edge 90+** (Good support)
- [ ] **Firefox 110+** (Good support)
- [ ] **Safari 16+** (Limited WebGPU)

## 📊 Performance Metrics

Expected performance:
- Initial load: < 3 seconds
- Visualization switch: < 500ms
- AI response: < 2 seconds (with Ollama)
- FPS: 30-60 for most visualizations
- Memory usage: < 500MB

## 🧪 Automated Testing Commands

```bash
# Type checking
npm run check

# Build test
npm run build

# Check for vulnerabilities
npm audit

# Update dependencies
npm update
```

## 📝 Testing Checklist

### Pre-Launch Checklist:
- [ ] Ollama installed and running
- [ ] At least one AI model pulled
- [ ] Node.js 18+ installed
- [ ] All dependencies installed
- [ ] Port 5000 available

### Functionality Checklist:
- [ ] AI responds to topics
- [ ] All 10 libraries load
- [ ] Visualizations are interactive
- [ ] Controls work properly
- [ ] No console errors
- [ ] Responsive on different screen sizes

### Performance Checklist:
- [ ] Page loads under 3 seconds
- [ ] Smooth animations (30+ FPS)
- [ ] No memory leaks
- [ ] Quick library switching

## 🎯 Test Scenarios

### Scenario 1: Educational Flow
1. Enter "Molecular Structure of Water"
2. Select Babylon.js visualization
3. Interact with 3D model
4. Switch to React Three Fiber
5. Compare visualizations

### Scenario 2: Data Analysis Flow
1. Enter "Statistical Data Analysis"
2. Select ECharts
3. Switch between 3D plot, Scatter, Network views
4. Test zoom and pan

### Scenario 3: Physics Education
1. Enter "Newton's Laws of Motion"
2. Select Matter.js
3. Interact with physics simulation
4. Test pause/play controls

## 📱 Mobile Testing (Optional)

If testing on mobile:
1. Use Chrome DevTools device emulation
2. Test touch interactions:
   - Pinch to zoom
   - Swipe to rotate
   - Tap to select

## 💡 Quality Assurance Tips

1. **Test with slow network**: DevTools → Network → Slow 3G
2. **Test with CPU throttling**: DevTools → Performance → 4x slowdown
3. **Test accessibility**: Use keyboard navigation (Tab, Enter, Escape)
4. **Test error recovery**: Stop Ollama mid-operation and restart

## 🚦 Ready for Production?

If all tests pass:
```bash
# Production build
npm run build

# Test production build
npm run start

# Open http://localhost:5000
```

## 📈 Monitoring

Monitor these during testing:
- Browser console for errors
- Network tab for failed requests
- Memory usage in Task Manager
- CPU usage during visualizations

---

**Happy Testing! 🎉**

Report any issues or suggestions for improvement.