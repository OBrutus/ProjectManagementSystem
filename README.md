# Project Management System

A simplified, premium-styled project management tool built with Django (Backend) and React (Frontend).

## Features
- **Multi-tenancy**: Manage multiple organizations with isolated workspaces.
- **Projects**: Create projects with due dates, descriptions, and status tracking.
- **Task Board**: Interactive Kanban-style board (Todo, In Progress, Done) for task management.
- **GraphQL API**: robust API powered by Graphene-Django.
- **Modern UI**: Polished interface built with React, TypeScript, TailwindCSS, and Apollo Client.

## Tech Stack
- **Backend**: Django, Graphene-Django, SQLite (Development).
- **Frontend**: React, TypeScript, TailwindCSS, Apollo Client, Vite.
- **Testing**: Django Test Framework (Backend), Vitest & React Testing Library (Frontend).

## Quick Start (Recommended)

The easiest way to run the entire stack is using the provided script:

```bash
./run_e2e.sh
```
This will start both the Django backend (port 8000) and Vite frontend (port 5173).

---

## Manual Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+

### 1. Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
```

Create a virtual environment and install dependencies:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Run database migrations:
```bash
python manage.py migrate
```

Start the development server:
```bash
python manage.py runserver
```
The GraphQL API will be available at: http://127.0.0.1:8000/graphql

### 2. Frontend Setup
Navigate to the `frontend` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
The application will be running at: http://localhost:5173

## Running Tests

### Backend Tests
The backend includes unit tests for Models and GraphQL API integration.
```bash
cd backend
# With venv activated:
python manage.py test projects
```

### Frontend Tests
The frontend uses Vitest for component testing.
```bash
cd frontend
npm run test
# OR
npx vitest run
```

## API Usage
You can explore the API using the GraphiQL interface at `http://localhost:8000/graphql` when the server is running.

**Example Query:**
```graphql
query {
  allOrganizations {
    name
    slug
    projects {
        name
        status
    }
  }
}
```
