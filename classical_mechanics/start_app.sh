#!/bin/bash

# Physics Education Web Application - Startup Script
# This script starts the Flask server and opens the application in your browser

echo "=========================================="
echo "🚀 Physics Education Web Application"
echo "=========================================="
echo ""

# Navigate to backend directory
cd "$(dirname "$0")/backend"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Creating virtual environment..."
    python3 -m venv venv
    
    echo "Installing dependencies..."
    source venv/bin/activate
    pip install -r requirements.txt
    echo "✅ Setup complete!"
    echo ""
fi

# Activate virtual environment
echo "📦 Activating virtual environment..."
source venv/bin/activate

# Check if dependencies are installed
if ! python -c "import flask" 2>/dev/null; then
    echo "❌ Flask not found! Installing dependencies..."
    pip install -r requirements.txt
fi

echo "✅ Virtual environment activated"
echo ""

# Start the Flask server in the background
echo "🌐 Starting Flask server..."
python app.py &
SERVER_PID=$!

# Wait for server to start
echo "⏳ Waiting for server to start..."
sleep 3

# Check if server started successfully
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Server started successfully!"
    echo ""
    echo "=========================================="
    echo "📚 Application Information"
    echo "=========================================="
    echo "🌐 URL: http://localhost:8080"
    echo "🔧 Process ID: $SERVER_PID"
    echo ""
    echo "📖 To stop the server:"
    echo "   Press CTRL+C in this terminal"
    echo "   or run: kill $SERVER_PID"
    echo "=========================================="
    echo ""
    
    # Open browser (macOS)
    echo "🌍 Opening browser..."
    sleep 2
    open http://localhost:8080
    
    echo ""
    echo "✨ Application is ready!"
    echo "   Enjoy exploring physics!"
    echo ""
    
    # Keep script running and wait for CTRL+C
    wait $SERVER_PID
else
    echo "❌ Failed to start server!"
    echo "   Please check for errors above."
    exit 1
fi

