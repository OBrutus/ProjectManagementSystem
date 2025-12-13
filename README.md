# Project Management System

A simplified project management tool built with Django (Backend) and React (Frontend).

## Features
- **Multi-tenancy**: Organizations isolate projects.
- **Project Management**: Create and track projects.
- **Task Board**: Kanban-style task management (Todo, In Progress, Done).
- **GraphQL API**: Powered by Graphene-Django.
- **Modern UI**: Built with React, TailwindCSS, and Apollo Client.

## Tech Stack
- **Backend**: Django, Graphene, SQLite (Fallback from Postgres due to env issues).
- **Frontend**: React, TypeScript, TailwindCSS, Apollo Client.

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- Docker (Optional, disabled in current config)

### Backend Setup
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Create virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Run migrations:
   ```bash
   python manage.py migrate
   ```
4. Start server:
   ```bash
   python manage.py runserver
   ```
   Backend runs at http://localhost:8000/graphql

### Frontend Setup
1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
   Frontend runs at http://localhost:5173

## Implementation Notes
- **Database**: Originally targeted PostgreSQL via Docker, but switched to SQLite for ease of local setup and stability during development.
- **Auth**: Simple organization selection is used instead of full user authentication (as per "simplified" scope, though User models are present).
- **Styling**: TailwindCSS is used for rapid UI development.

## API Documentation
The GraphQL endpoint is at `/graphql`.
Browsable GraphiQL interface is enabled when `DEBUG=True`.

Sample Query:
```graphql
query {
  allOrganizations {
    name
    slug
  }
}
```
