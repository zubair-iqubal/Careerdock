# CareerDock 🚀

**CareerDock** — A Smart Placement Management System designed for SRM University to streamline the campus recruitment process and provide data-driven insights for placement coordination.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database](#database)
- [Docker Deployment](#docker-deployment)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [License](#license)

---

## 📝 Overview

CareerDock is a comprehensive placement management system that facilitates communication between students and the Training & Placement Office (TPO). It provides:

- **Student Dashboard**: View job opportunities, apply for positions, track application status, and manage placement information
- **TPO Portal**: Manage student records, upload job postings, track placements, and view analytics
- **Placement Analytics**: Real-time insights on placement statistics, branch-wise performance, and salary distributions
- **AI Chatbot**: Intelligent assistance for placement-related queries powered by Google Generative AI

---

## ✨ Features

### For Students
- ✅ User registration and secure login
- ✅ Browse and apply for job opportunities
- ✅ Track application status in real-time
- ✅ Manage personal profiles (skills, qualifications, placement status)
- ✅ View placement timeline and important announcements
- ✅ AI-powered chatbot for placement guidance

### For TPO (Training & Placement Office)
- ✅ Manage student database and records
- ✅ Create and manage job postings
- ✅ Update student placement status
- ✅ Track applications and shortlisted candidates
- ✅ View comprehensive placement analytics
- ✅ Generate reports on placements and statistics

### Analytics & Insights
- 📊 Total registered students and placement statistics
- 📈 Branch-wise placement percentage
- 💼 Monthly offer trends
- 💰 Salary package distribution
- 🏢 Top hiring companies and trends

---

## 🛠 Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLAlchemy ORM with SQLite
- **Authentication**: JWT, Passlib with Bcrypt
- **API Security**: CORS middleware
- **Dependencies**:
  - fastapi==0.110.0
  - uvicorn[standard]==0.30.0
  - sqlalchemy==2.0.29
  - passlib[bcrypt]==1.7.4
  - email-validator
  - bcrypt==4.0.1
  - PyJWT==2.12.1
  - python-multipart==0.0.9

### Frontend
- **Framework**: React 18.3.1
- **Build Tool**: Vite 5.4.2
- **Styling**: CSS
- **HTTP Client**: Fetch API

### Chatbot Service
- **Framework**: FastAPI (Python)
- **AI Model**: Google Generative AI (Gemini)
- **Dependencies**:
  - fastapi
  - uvicorn[standard]
  - google-generativeai
  - python-dotenv

### DevOps
- **Containerization**: Docker & Docker Compose
- **Database**: SQLite (lightweight, file-based)

---

## 📁 Project Structure

```
careerdock/
├── backend/                    # Python FastAPI backend
│   ├── main.py                # API endpoints and route handlers
│   ├── models.py              # SQLAlchemy database models
│   ├── schemas.py             # Pydantic request/response schemas
│   ├── database.py            # Database configuration
│   ├── seed_data.py           # Initial data seeding
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile             # Backend containerization
│   └── db/
│       └── app.db             # SQLite database
│
├── frontend/                  # React Vite frontend
│   ├── Dockerfile             # Frontend containerization
│   └── (HTML, CSS, JS files)
│
├── src/                       # Frontend source code
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Main App component
│   ├── api.js                # API client utilities
│   ├── data.js               # Static data
│   ├── styles.css            # Global styles
│   └── components/
│       ├── LoginScreens.jsx  # Login pages
│       ├── RoleSelect.jsx    # Role selection
│       ├── StudentPortal.jsx # Student dashboard
│       ├── TPOPortal.jsx     # TPO dashboard
│       ├── Shared.jsx        # Shared components
│       └── ChatbotPanel.jsx  # Chatbot UI
│
├── chatbot/                   # FastAPI chatbot service
│   ├── main.py               # Chatbot API endpoints
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile            # Chatbot containerization
│   └── placebot/             # Chatbot frontend (embedded)
│
├── docker-compose.yml         # Docker Compose configuration
├── package.json              # Frontend dependencies
├── vite.config.js            # Vite configuration
├── index.html                # Frontend entry HTML
├── .env                      # Environment variables (not in repo)
└── README.md                 # This file
```

---

## 📦 Prerequisites

Ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.10 or higher) - [Download](https://www.python.org/)
- **Docker & Docker Compose** - [Download](https://www.docker.com/)
- **Git** - [Download](https://git-scm.com/)

---

## 🚀 Installation & Setup

### Option 1: Manual Setup (Development)

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/careerdock.git
cd careerdock
```

#### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### 3. Frontend Setup
```bash
# Navigate to root directory
cd ..

# Install frontend dependencies
npm install
```

#### 4. Chatbot Setup
```bash
# Navigate to chatbot directory
cd chatbot

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### 5. Environment Configuration
Create a `.env` file in the root directory:
```env
# Backend
DATABASE_URL=sqlite:///./db/app.db
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:8000

# Chatbot
GEMINI_API_KEY=your_gemini_api_key_here

# Frontend
VITE_API_URL=http://localhost:8000
VITE_CHATBOT_URL=http://localhost:8001
```

---

### Option 2: Docker Setup (Production)

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/careerdock.git
cd careerdock
```

#### 2. Create .env File
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

#### 3. Build and Run Containers
```bash
# Build all images and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Chatbot API**: http://localhost:8001

---

## 🏃 Running the Application

### Manual Run (Development)

#### Terminal 1 - Backend
```bash
cd backend
# Activate venv
python -m venv venv
# On Windows: venv\Scripts\activate
# On macOS/Linux: source venv/bin/activate

# Run backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Terminal 2 - Frontend
```bash
# Activate venv (if needed)
npm run dev
```

#### Terminal 3 - Chatbot
```bash
cd chatbot
# Activate venv
python -m venv venv
# On Windows: venv\Scripts\activate
# On macOS/Linux: source venv/bin/activate

# Run chatbot
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

Access the application:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Chatbot API**: http://localhost:8001

---

## 🔌 API Endpoints

### Authentication
- `POST /auth/login` - User login (students & TPO)

### Users
- `GET /users` - List all students
- `GET /students` - List students with detailed info
- `POST /users` - Create new user (registration)
- `PUT /users/{user_id}` - Update user (TPO only)
- `PUT /users/{user_id}/seeking` - Update job-seeking status (students)
- `DELETE /users/{user_id}` - Delete user

### Jobs
- `GET /jobs` - List all job postings
- `POST /jobs` - Create job posting (TPO)
- `PUT /jobs/{job_id}` - Update job posting (TPO)
- `DELETE /jobs/{job_id}` - Delete job posting (TPO)

### Applications
- `POST /applications` - Apply for a job (students)
- `GET /applications` - List applications
- `GET /applications/{student_id}` - Get student's applications

### Analytics & Timeline
- `GET /analytics` - Get placement analytics
- `GET /timeline` - Get placement timeline events
- `GET /activity` - Get activity logs
- `GET /health` - API health check

---

## 💾 Database

The application uses **SQLite** with the following models:

### User
- Stores student and TPO records
- Fields: id, role, reg_no, email, password_hash, name, cgpa, branch, year, phone, city, skills, seeking, placed, company, offer_type

### Job
- Stores job postings from companies
- Fields: id, company, role, package, type, cgpa, deadline, skills, logo, color

### Application
- Tracks student applications to jobs
- Fields: id, student_id, job_id, status, created_at

### TimelineEvent
- Tracks important placement events
- Fields: id, title, description, date, event_type

### ActivityLog
- Logs user activities
- Fields: id, user_id, activity_type, details, timestamp

---

## 🐳 Docker Deployment

### Docker Compose Services

**Backend** (Port 8000)
- FastAPI application with SQLite database
- Auto-reloads on file changes (development)

**Frontend** (Port 5173)
- React Vite application
- Hot module replacement for development

**Chatbot** (Port 8001)
- FastAPI chatbot service
- Requires `GEMINI_API_KEY` environment variable

### Common Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Rebuild images
docker-compose up -d --build

# Stop services
docker-compose down

# Remove volumes and clean up
docker-compose down -v
```

---

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=sqlite:///./db/app.db

# API Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://frontend:5173

# Chatbot Configuration (Required for chatbot service)
GEMINI_API_KEY=your_google_generative_ai_api_key

# Frontend Configuration
VITE_API_URL=http://localhost:8000
VITE_CHATBOT_URL=http://localhost:8001
```

### Getting a Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it in your `.env` file

---

## 🎯 User Roles & Access

### Student Role
- Can register and log in with registration number
- View job postings
- Apply for jobs
- Track application status
- Update profile and skills
- Access AI chatbot for guidance

### TPO Role
- Can log in with email
- Manage all student records
- Create and manage job postings
- Update student placement status
- View placement analytics and reports
- Manage timeline events and announcements

---

## 🧪 Testing

### API Testing with cURL or Postman

```bash
# Health check
curl http://localhost:8000/health

# Login as student
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"role":"student","identifier":"REG123","password":"password"}'

# Get all jobs
curl http://localhost:8000/jobs

# Get analytics
curl http://localhost:8000/analytics
```

---

## 📊 Development Features

### Hot Reload
- Backend: Uvicorn auto-reload on file changes
- Frontend: Vite HMR (Hot Module Replacement)
- Chatbot: Uvicorn auto-reload enabled

### Database Seeding
The application automatically seeds initial data on startup if the database is empty (via `seed_data.py`).

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📧 Support & Contact

For questions, issues, or suggestions:
- Open an issue on GitHub
- Contact the development team
- Email: support@careerdock.example.com

---

## 🙏 Acknowledgments

- Built for **SRM University**
- Powered by **FastAPI** and **React**
- Enhanced with **Google Generative AI**

---

**Happy Career Building! 🎓**

