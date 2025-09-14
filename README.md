# GenAI Stack - Complete Documentation

## 📁 Project Structure
```
genai-stack/
├── frontend/                 # React.js Frontend Application
│   ├── public/              # Static assets
│   │   ├── index.html       # Main HTML template
│   │   └── vite.svg         # Vite logo
│   ├── src/                 # Source code
│   │   ├── assets/          # Images, icons, etc.
│   │   ├── components/      # React components
│   │   │   ├── nodes/       # Custom node components
│   │   │   ├── ConfigurationPanel.jsx
│   │   │   ├── ChatModal.jsx
│   │   │   ├── Editor.jsx
│   │   │   ├── Header.jsx
│   │   │   └── MyStacks.jsx
│   │   ├── hooks/           # Custom React hooks
│   │   │   ├── useReactFlow.js
│   │   │   └── useWorkflowValidation.js
│   │   ├── services/        # API services
│   │   │   ├── api.js
│   │   │   └── workflowSimulator.js
│   │   ├── App.jsx          # Main application component
│   │   ├── App.css          # Application styles
│   │   └── index.css        # Global styles
│   ├── package.json         # Node.js dependencies
│   ├── vite.config.js       # Vite configuration
│   └── index.html           # HTML entry point
├── backend/                 # FastAPI Backend Application
│   ├── services/            # Business logic services
│   │   ├── llm_service.py   # AI model integrations
│   │   └── file_processor.py # Document processing
│   ├── database.py          # Database models and connection
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment variables
│   └── uploads/             # File upload directory
└── README.md               # This documentation file
```

## 🏗️ Architecture Overview
### Frontend Architecture (React + Vite)
The frontend is built with React.js using Vite as the build tool. It follows a component-based architecture with:

- **Component Layer**: React components for UI rendering
- **State Management**: React hooks for local state management
- **Service Layer**: API communication services
- **Styling**: CSS modules and global styles

### Backend Architecture (FastAPI + PostgreSQL)
The backend uses FastAPI with a service-oriented architecture:

- **API Layer**: FastAPI endpoints for RESTful operations
- **Service Layer**: Business logic and AI integrations
- **Data Layer**: PostgreSQL database with SQLAlchemy ORM
- **File Processing**: Document upload and text extraction

## 🔄 Data Flow Diagram
```
User Interface → React Components → API Services → FastAPI Endpoints
      ↑               ↓                  ↓               ↓
   Rendering   State Management   Business Logic   Database Operations
      ↑               ↓                  ↓               ↓
   Browser       React Hooks        Python Services   PostgreSQL
```

## 📋 Component Documentation
### Frontend Components
1. **App.jsx (Main Application)**
   - Root component that manages application state and routing
   - Handles navigation and provides context
   - Manages workflow state and modal visibility

2. **Editor.jsx (Workflow Canvas)**
   - React Flow canvas implementation
   - Drag-and-drop workflow builder
   - Manages nodes and connections
   - Integrated with configuration panel

3. **ConfigurationPanel.jsx (Node Configuration)**
   - Right-side panel for node setup
   - Dynamic form rendering by node type
   - Real-time validation and updates

4. **Node Components**
   - Custom React Flow nodes (InputNode, LLMNode, etc.)
   - Visual representation of workflow
   - Shows configuration data

### Backend Components
1. **main.py (FastAPI Application)**
   - Entry point with API routing
   - CORS, database session management
   - Error handling

2. **database.py (Database Models)**
   - SQLAlchemy ORM models
   - Database connection pooling
   - Table migrations

3. **llm_service.py (AI Integration)**
   - Integration with OpenAI, Gemini
   - Temperature/parameter control
   - Error handling and fallbacks

4. **file_processor.py (Document Processing)**
   - PDF extraction (PyMuPDF)
   - File validation
   - Async processing

## 🗄️ Database Schema
```sql
CREATE TABLE workflows (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    description TEXT,
    nodes JSON NOT NULL,
    edges JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documents (
    id VARCHAR PRIMARY KEY,
    filename VARCHAR NOT NULL,
    original_name VARCHAR NOT NULL,
    file_path VARCHAR NOT NULL,
    file_size VARCHAR,
    workflow_id VARCHAR,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_sessions (
    id VARCHAR PRIMARY KEY,
    workflow_id VARCHAR NOT NULL,
    messages JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔌 API Endpoints
### Workflow Management
- `GET /workflows`
- `POST /workflows`
- `GET /workflows/{id}`
- `PUT /workflows/{id}`
- `DELETE /workflows/{id}`

### AI Services
- `POST /chat`
- `POST /upload`
- `POST /test/ai`
- `POST /test/search`

### Utility Endpoints
- `GET /`
- `GET /health`
- `GET /docs`

## 🎨 UI/UX Design System
- **Colors**: Green `#44924C`, Blue `#3B82F6`, Gray backgrounds
- **Typography**: Inter (600-700 for headings)
- **Styles**: 8px grid, 8px border radius, subtle shadows
- **Transitions**: 0.2s ease animations

## 🔐 Security Considerations
- **Auth**: JWT (optional), API keys
- **Data**: Env vars, ORM against SQLi, file validation
- **Rate Limiting**: Request limits, sanitization
- **Protection**: XSS via React escaping

## 🚀 Deployment Guide
### Frontend (Vercel)
```bash
cd frontend
npm install
npm run build
npx vercel --prod
```

### Backend (Railway)
```bash
cd backend
pip install -r requirements.txt
railway login
railway init
railway deploy
```

### Env Vars
```bash
# Frontend
VITE_API_URL=https://your-backend.railway.app

# Backend
OPENAI_API_KEY=your_openai_key
GEMINI_API_KEY=your_gemini_key
SERPAPI_API_KEY=your_serpapi_key
DATABASE_URL=postgresql://user:pass@host:port/db
```

## 🧪 Testing Strategy
- **Frontend**: `npm test`, E2E, coverage
- **Backend**: `pytest`, API tests, coverage
- **Goal**: 80%+ coverage, error scenarios covered

## 📊 Performance Optimization
- **Frontend**: React.memo, useCallback, lazy loading, image optimization
- **Backend**: Query optimization, pooling, compression, caching
- **Monitoring**: APM, error tracking, analytics, response time monitoring

## 🔧 Development Workflow
- **Branches**: main, develop, feature/*, bugfix/*, release/*
- **Commits**: feat, fix, docs, style, refactor, test, chore
- **Reviews**: PR → develop, automated tests, approvals

## 🤝 Contributing Guidelines
- **Setup**: Clone, `npm install` frontend, `venv` + `pip install` backend
- **Standards**: ESLint, Black, Prettier, Husky
- **Docs**: JSDoc, README, API docs, changelog

## 🆘 Troubleshooting
- **Frontend**: Clear `node_modules`, check Node 16+
- **Backend**: Check Python 3.8+, recreate `venv`
- **Database**: Ensure PostgreSQL service up
- **Debug**: `npm run dev`, `python main.py --debug`

## 📈 Monitoring and Analytics
- **Monitoring**: Sentry, New Relic, ELK, Pingdom
- **Analytics**: User tracking, usage metrics
- **Business**: Workflow stats, API usage, retention

## 🔮 Future Enhancements
- **Short-term**: Auth, versioning, conditional nodes, real-time collab
- **Medium**: Plugin system, advanced configs, templates, mobile app
- **Long-term**: Enterprise features, advanced analytics, more AI providers, desktop app

## 📝 License
MIT License. See LICENSE.

- React: MIT
- FastAPI: MIT
- React Flow: MIT
- PostgreSQL: PostgreSQL License

## 🤝 Support and Community
- Docs, tutorials, example workflows
- Community: Discord, GitHub Discussions, Stack Overflow
- Enterprise: Dedicated support, SLA, custom dev, training
