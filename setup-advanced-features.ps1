# Advanced Features - Quick Setup Script
# Run this from the project root directory

Write-Host "🚀 AIMS Advanced Features Setup" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "frontend") -or -not (Test-Path "backend")) {
    Write-Host "❌ Error: Please run this script from the project root directory" -ForegroundColor Red
    Write-Host "   Expected: code/" -ForegroundColor Yellow
    exit 1
}

Write-Host "📦 Step 1: Installing Frontend Dependencies" -ForegroundColor Green
Write-Host "   Installing Three.js, react-three-fiber, and @react-three/drei..." -ForegroundColor Gray
Write-Host ""

Set-Location frontend
$frontendInstall = $true

try {
    npm install three @react-three/fiber @react-three/drei
    Write-Host "✅ Frontend dependencies installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
    Write-Host "   Try manually: cd frontend; npm install three @react-three/fiber @react-three/drei" -ForegroundColor Yellow
    $frontendInstall = $false
}

Write-Host ""
Set-Location ..

Write-Host "📦 Step 2: Installing Backend Dependencies" -ForegroundColor Green
Write-Host "   Installing Express, Twilio, CORS, dotenv..." -ForegroundColor Gray
Write-Host ""

Set-Location backend/server
$backendInstall = $true

try {
    npm install
    Write-Host "✅ Backend dependencies installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install backend dependencies" -ForegroundColor Red
    Write-Host "   Try manually: cd backend/server; npm install" -ForegroundColor Yellow
    $backendInstall = $false
}

Write-Host ""
Set-Location ../..

Write-Host "📝 Step 3: Configuration" -ForegroundColor Green
Write-Host ""

# Check if .env exists
if (-not (Test-Path "backend/server/.env")) {
    Write-Host "   Creating .env file from template..." -ForegroundColor Gray
    Copy-Item "backend/server/.env.example" "backend/server/.env"
    Write-Host "✅ .env file created" -ForegroundColor Green
    Write-Host "   📌 Note: Server will run in MOCK mode (no Twilio needed)" -ForegroundColor Yellow
    Write-Host "   📌 To enable Twilio: Edit backend/server/.env and add credentials" -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "✨ Setup Complete!" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

if ($frontendInstall -and $backendInstall) {
    Write-Host "🎉 All dependencies installed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📚 Next Steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Start the backend:" -ForegroundColor White
    Write-Host "   cd backend" -ForegroundColor Gray
    Write-Host "   python app.py" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Start the notification server (optional - runs in mock mode):" -ForegroundColor White
    Write-Host "   cd backend/server" -ForegroundColor Gray
    Write-Host "   npm start" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Start the frontend:" -ForegroundColor White
    Write-Host "   cd frontend" -ForegroundColor Gray
    Write-Host "   npm run dev" -ForegroundColor Gray
    Write-Host ""
    Write-Host "4. Open your browser:" -ForegroundColor White
    Write-Host "   http://localhost:5173/advanced-demo" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📖 Documentation:" -ForegroundColor Cyan
    Write-Host "   • ADVANCED_FEATURES_README.md - Setup guide" -ForegroundColor Gray
    Write-Host "   • ADVANCED_INTEGRATION_GUIDE.md - Integration examples" -ForegroundColor Gray
    Write-Host "   • ADVANCED_FEATURES_SUMMARY.md - Complete overview" -ForegroundColor Gray
    Write-Host ""
    Write-Host "💬 WhatsApp Setup (Optional):" -ForegroundColor Cyan
    Write-Host "   To enable Twilio WhatsApp messaging:" -ForegroundColor Gray
    Write-Host "   1. Sign up at https://www.twilio.com" -ForegroundColor Gray
    Write-Host "   2. Get your Account SID and Auth Token" -ForegroundColor Gray
    Write-Host "   3. Edit backend/server/.env with your credentials" -ForegroundColor Gray
    Write-Host "   4. Restart notification server" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host "⚠️  Some installations failed. Please check the errors above." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Manual installation commands:" -ForegroundColor Cyan
    
    if (-not $frontendInstall) {
        Write-Host ""
        Write-Host "Frontend:" -ForegroundColor Yellow
        Write-Host "  cd frontend" -ForegroundColor Gray
        Write-Host "  npm install three @react-three/fiber @react-three/drei" -ForegroundColor Gray
    }
    
    if (-not $backendInstall) {
        Write-Host ""
        Write-Host "Backend:" -ForegroundColor Yellow
        Write-Host "  cd backend/server" -ForegroundColor Gray
        Write-Host "  npm install" -ForegroundColor Gray
    }
    Write-Host ""
}

Write-Host "🚀 Happy coding!" -ForegroundColor Cyan
Write-Host ""
