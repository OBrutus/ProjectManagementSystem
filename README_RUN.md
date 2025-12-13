# Quick Start Guide

This guide explains how to run the full application stack (Backend + Frontend) using the automated script.

## Prerequisites
Ensure you have the following installed on your system:
- **Python 3.8+**
- **Node.js 16+** & **npm**

## One-Command Start
We have provided a helper script `run_e2e.sh` that handles setup and execution for both the backend and frontend.

1.  **Make the script executable** (first time only):
    ```bash
    chmod +x run_e2e.sh
    ```

2.  **Run the script**:
    ```bash
    ./run_e2e.sh
    ```

### What the script does:
1.  **Backend**:
    - Creates a Python virtual environment (`backend/venv`) if missing.
    - Installs dependencies from `requirements.txt`.
    - Runs database migrations (SQLite).
    - Starts the Django development server on port `8000`.
2.  **Frontend**:
    - Installs node modules if missing.
    - Starts the Vite development server on port `5173`.

## Accessing the App
- **Frontend URL**: [http://localhost:5173](http://localhost:5173)
- **GraphQL Browser**: [http://localhost:8000/graphql](http://localhost:8000/graphql)

## Stopping the App
Simply press `Ctrl+C` in the terminal window where the script is running. The script will automatically clean up the background processes for Django and React.
