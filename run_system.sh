#!/bin/bash

echo "========================================"
echo "Healthcare Prediction System"
echo "========================================"
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed or not in PATH"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

echo "Python found! Checking version..."
python3 --version

echo
echo "Checking if virtual environment exists..."
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to create virtual environment"
        exit 1
    fi
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing/updating dependencies..."
pip install -r requirements.txt

echo
echo "Starting the Healthcare Prediction System..."
echo
echo "The system will be available at: http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo

python app.py

echo
echo "System stopped."
