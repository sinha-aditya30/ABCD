# Flask Backend Setup & Installation Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8 or higher**
  - Check version: `python --version`
  - Download from: https://www.python.org/downloads/

- **pip** (Python package manager)
  - Usually comes with Python
  - Check version: `pip --version`

## 🚀 Installation Methods

### Method 1: Automated Setup (Recommended)

The easiest way to get started:

```powershell
cd backend
.\start.ps1
```

This PowerShell script will:
1. Create a Python virtual environment
2. Install all dependencies
3. Start the Flask server on port 5000

### Method 2: Manual Setup

If you prefer manual control:

#### Step 1: Navigate to Backend Directory
```powershell
cd c:\Users\sinha\OneDrive\Desktop\code\backend
```

#### Step 2: Create Virtual Environment
```powershell
python -m venv venv
```

#### Step 3: Activate Virtual Environment
```powershell
# Windows PowerShell
.\venv\Scripts\Activate.ps1

# Windows CMD
.\venv\Scripts\activate.bat

# Git Bash
source venv/Scripts/activate
```

#### Step 4: Install Dependencies
```powershell
pip install -r requirements.txt
```

#### Step 5: Start the Server
```powershell
python app.py
```

### Method 3: System-Wide Installation (Not Recommended)

Install packages globally without virtual environment:

```powershell
pip install Flask==3.0.0 flask-cors==4.0.0 requests==2.31.0
python app.py
```

**Note:** Virtual environments are recommended to avoid package conflicts.

## ✅ Verify Installation

Once the server starts, you should see:

```
AIMS Flask Backend running on http://localhost:5000
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.x.x:5000
```

### Test the Installation

#### Option 1: Browser
Open http://localhost:5000/api/health in your browser.

You should see:
```json
{
  "ok": true,
  "status": "running",
  "ts": "2025-11-09T10:30:00.123456"
}
```

#### Option 2: PowerShell
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health"
```

#### Option 3: Python Test Script
```powershell
python test_api.py
```

#### Option 4: PowerShell Test Script
```powershell
.\test_api.ps1
```

## 📁 Project Structure

After installation, your backend folder will look like:

```
backend/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── start.ps1             # Automated startup script
├── test_api.py           # Python test suite
├── test_api.ps1          # PowerShell test suite
├── README.md             # Documentation
├── QUICKSTART.md         # Quick reference
├── ARCHITECTURE.md       # Architecture comparison
├── INSTALL.md           # This file
├── .gitignore           # Git ignore rules
├── venv/                # Virtual environment (created)
│   ├── Scripts/
│   ├── Lib/
│   └── ...
├── core/                # Core business logic
│   ├── __init__.py
│   ├── inventory.py    # Inventory management
│   ├── detection.py    # Detection processing
│   ├── orders.py       # Order management
│   └── audit.py        # Audit logging
└── data/               # Data files (auto-created)
    ├── inventory.json  # Inventory data
    ├── orders.json     # Order data
    └── audit.json      # Audit events
```

## 🔧 Configuration

### Environment Variables

You can configure the backend using environment variables:

```powershell
# Change port (default: 5000)
$env:PORT = "8000"
python app.py

# Set Flask environment
$env:FLASK_ENV = "production"
python app.py

# Disable debug mode
$env:FLASK_DEBUG = "0"
python app.py
```

### Data Directory

By default, data is stored in `backend/data/`. To change:

Edit `core/inventory.py`, `core/orders.py`, and `core/audit.py`:

```python
# Change data directory
data_dir = Path("/custom/path/to/data")
```

## 🐛 Troubleshooting

### Problem: "python: command not found"

**Solution:** Python is not installed or not in PATH.

1. Download Python from https://python.org
2. During installation, check "Add Python to PATH"
3. Restart terminal

### Problem: "pip: command not found"

**Solution:** pip is not available.

```powershell
python -m ensurepip --upgrade
```

### Problem: Virtual environment activation fails

**Solution:** PowerShell execution policy issue.

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Problem: Port 5000 already in use

**Solution:** Change the port or stop the conflicting process.

```powershell
# Change port
$env:PORT = "5001"
python app.py

# Or find and stop the process using port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess
```

### Problem: Module import errors

**Solution:** Ensure you're in the virtual environment and dependencies are installed.

```powershell
# Activate venv
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r requirements.txt --upgrade
```

### Problem: Permission denied errors

**Solution:** Run PowerShell as Administrator or change execution policy.

```powershell
# Run as admin or:
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
```

### Problem: Flask app doesn't restart after code changes

**Solution:** Debug mode should auto-reload. If not:

```powershell
$env:FLASK_DEBUG = "1"
python app.py
```

Or manually restart the server (Ctrl+C, then `python app.py`).

## 🔄 Updating

To update the backend:

```powershell
# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Update dependencies
pip install -r requirements.txt --upgrade

# Restart server
python app.py
```

## 🧹 Cleanup

### Deactivate Virtual Environment
```powershell
deactivate
```

### Remove Virtual Environment
```powershell
Remove-Item -Recurse -Force venv
```

### Clear Data Files
```powershell
Remove-Item -Recurse -Force data
```

### Complete Cleanup
```powershell
Remove-Item -Recurse -Force venv, data, __pycache__
Get-ChildItem -Recurse -Filter "*.pyc" | Remove-Item
```

## 📦 Dependencies Explained

### Core Dependencies

1. **Flask** (3.0.0)
   - Web framework for building APIs
   - Handles routing, requests, responses

2. **flask-cors** (4.0.0)
   - Enables Cross-Origin Resource Sharing
   - Allows frontend to communicate with backend

3. **Werkzeug** (3.0.1)
   - WSGI utility library (comes with Flask)
   - Handles HTTP request/response

4. **requests** (2.31.0)
   - HTTP library for testing
   - Used in test scripts

## 🚀 Production Deployment

For production use, don't use the built-in Flask server. Use a production WSGI server:

### Option 1: Gunicorn (Linux/Mac)

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Option 2: Waitress (Windows)

```powershell
pip install waitress
waitress-serve --host=0.0.0.0 --port=5000 app:app
```

### Option 3: Docker

Create `Dockerfile`:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

Build and run:

```powershell
docker build -t aims-backend .
docker run -p 5000:5000 aims-backend
```

## 📝 Next Steps

After successful installation:

1. ✅ Verify server is running: http://localhost:5000/api/health
2. ✅ Run tests: `python test_api.py` or `.\test_api.ps1`
3. ✅ Read API documentation: `README.md`
4. ✅ Explore endpoints with Postman or curl
5. ✅ Connect your frontend to port 5000
6. ✅ Integrate with ML/AI models (see `ARCHITECTURE.md`)

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting section
2. Review `README.md` for API documentation
3. Check `ARCHITECTURE.md` for design details
4. Ensure Python version is 3.8+
5. Verify all dependencies are installed
6. Check server logs for error messages

## 📚 Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [Python Virtual Environments Guide](https://docs.python.org/3/tutorial/venv.html)
- [REST API Best Practices](https://restfulapi.net/)
- [Python pip Guide](https://pip.pypa.io/en/stable/)

---

**Installation successful? Start testing the API! 🎉**

```powershell
python test_api.py
```
