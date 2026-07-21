# Lead Intelligence System

A full-stack Lead Intelligence System built using FastAPI, React, TypeScript, Tailwind CSS, and Supabase.

## Features

- Upload CSV/Excel files
- Dashboard with statistics
- Analytics page
- Data preview
- Pagination
- Responsive UI
- REST API
- Cloud Deployment

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- FastAPI
- Python
- Pandas

### Database
- Supabase PostgreSQL

### Deployment
- Frontend: Vercel
- Backend: Render

## Project Structure

```
Lead-Intelligence-System
│
├── backend
│   ├── app
│   │   ├── api
│   │   ├── services
│   │   ├── models
│   │   ├── database
│   │   ├── main.py
│   │   └── config.py
│   │
│   └── requirements.txt
│
├── frontend
│   ├── src
│   │   ├── pages
│   │   ├── components
│   │   ├── services
│   │   ├── hooks
│   │   └── App.tsx
│   │
│   └── package.json
│
└── README.md
```

## Installation

### Backend

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
npm install
npm run dev
```

## Environment Variables

Frontend

```
VITE_API_URL=https://your-backend.onrender.com
```

Backend

```
SUPABASE_URL=
SUPABASE_KEY=
```

## Screenshots

- Dashboard
- Analytics
- Upload Page

## Future Improvements

- Authentication
- Search
- Charts
- Export Reports
