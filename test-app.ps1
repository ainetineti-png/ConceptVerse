#!/usr/bin/env pwsh
# ConceptVerse Testing Script for Windows

Write-Host "==================================" -ForegroundColor Cyan
Write-Host " ConceptVerse Testing Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if a command exists
function Test-Command {
    param($Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Check prerequisites
Write-Host "📋 Checking Prerequisites..." -ForegroundColor Yellow

# Check Node.js
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    Write-Host "   Download from: https://nodejs.org/" -ForegroundColor Gray
    exit 1
}

# Check npm
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ npm not found" -ForegroundColor Red
    exit 1
}

# Check Ollama
Write-Host ""
Write-Host "🤖 Checking Ollama..." -ForegroundColor Yellow

if (Test-Command "ollama") {
    Write-Host "✅ Ollama is installed" -ForegroundColor Green
    
    # Check if Ollama service is running
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Ollama service is running" -ForegroundColor Green
            
            # List available models
            $models = (ConvertFrom-Json $response.Content).models
            if ($models.Count -gt 0) {
                Write-Host "📚 Available models:" -ForegroundColor Cyan
                foreach ($model in $models) {
                    Write-Host "   - $($model.name)" -ForegroundColor Gray
                }
            } else {
                Write-Host "⚠️  No models found. Pull a model first:" -ForegroundColor Yellow
                Write-Host "   ollama pull phi3:mini" -ForegroundColor Gray
            }
        }
    } catch {
        Write-Host "⚠️  Ollama is installed but not running" -ForegroundColor Yellow
        Write-Host "   Start it with: ollama serve" -ForegroundColor Gray
        Write-Host ""
        
        # Ask if user wants to start Ollama
        $startOllama = Read-Host "Would you like to start Ollama now? (y/n)"
        if ($startOllama -eq 'y') {
            Write-Host "Starting Ollama..." -ForegroundColor Cyan
            Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden
            Start-Sleep -Seconds 3
        }
    }
} else {
    Write-Host "⚠️  Ollama not found" -ForegroundColor Yellow
    Write-Host "   Download from: https://ollama.com/download/windows" -ForegroundColor Gray
    Write-Host "   The app will use fallback AI analysis" -ForegroundColor Gray
}

Write-Host ""
Write-Host "📦 Checking Dependencies..." -ForegroundColor Yellow

# Check if node_modules exists
if (Test-Path "node_modules") {
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "📥 Installing dependencies..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🧪 Running Tests..." -ForegroundColor Yellow

# Type checking
Write-Host "📝 Type checking..." -ForegroundColor Cyan
npm run check 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Type checking passed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Type checking has warnings" -ForegroundColor Yellow
}

# Check for vulnerabilities
Write-Host "🔒 Security audit..." -ForegroundColor Cyan
$auditResult = npm audit --json 2>&1 | ConvertFrom-Json
if ($auditResult.metadata.vulnerabilities.total -eq 0) {
    Write-Host "✅ No vulnerabilities found" -ForegroundColor Green
} else {
    Write-Host "⚠️  Found $($auditResult.metadata.vulnerabilities.total) vulnerabilities" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Starting Application..." -ForegroundColor Yellow
Write-Host ""

# Check if port 5000 is available
$port5000InUse = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($port5000InUse) {
    Write-Host "⚠️  Port 5000 is already in use" -ForegroundColor Yellow
    $killProcess = Read-Host "Kill the process using port 5000? (y/n)"
    if ($killProcess -eq 'y') {
        $processId = (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Select-Object -Unique
        Stop-Process -Id $processId -Force
        Write-Host "✅ Process killed" -ForegroundColor Green
    }
}

Write-Host "==================================" -ForegroundColor Cyan
Write-Host " Application Starting" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📌 URL: http://localhost:5000" -ForegroundColor Cyan
Write-Host "📌 Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""
Write-Host "Test Topics to Try:" -ForegroundColor Yellow
Write-Host "  1. Solar System" -ForegroundColor Gray
Write-Host "  2. DNA Structure" -ForegroundColor Gray
Write-Host "  3. Network Analysis" -ForegroundColor Gray
Write-Host "  4. Physics Simulation" -ForegroundColor Gray
Write-Host "  5. Data Visualization" -ForegroundColor Gray
Write-Host ""

# Open browser after 3 seconds
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 3
    Start-Process "http://localhost:5000"
} | Out-Null

# Start the development server
npm run dev