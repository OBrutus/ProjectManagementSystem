#!/bin/bash

# Function to kill processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    if [ -n "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
    fi
    exit
}

# Trap interrupts
trap cleanup SIGINT SIGTERM

echo "🚀 Starting Project Management System E2E Script..."

# Check prerequisites
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ Node/npm is not installed."
    exit 1
fi

# 1. Backend Setup
echo "=================================="
echo "📦 Setting up Backend (Django)..."
echo "=================================="
cd backend

# Create venv if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install dependencies
echo "Installing Python requirements..."
pip install -q -r requirements.txt

# Database Migrations
echo "Running Database Migrations..."
python manage.py migrate --noinput

# Start Backend
echo "🐍 Starting Django Server..."
python manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!

# Wait for backend to be ready (naive check)
sleep 3

cd ..

# 2. Frontend Setup
echo "=================================="
echo "🎨 Setting up Frontend (React)..."
echo "=================================="
cd frontend

# Install dependencies if node_modules missing
if [ ! -d "node_modules" ]; then
    echo "Installing Node modules..."
    npm install
fi

# Start Frontend
echo "⚛️ Starting React Frontend..."
npm run dev -- --host &
FRONTEND_PID=$!

cd ..

echo "=================================="
echo "✅ SYSTEM RUNNING"
echo "=================================="
echo "   🌍 Frontend: http://localhost:5173"
echo "   ⚙️ Backend:  http://localhost:8000/graphql"
echo ""
echo "   Press Ctrl+C to stop everything."
echo "=================================="

# Keep script running to maintain locks on background jobs
wait
