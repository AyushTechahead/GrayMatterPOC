
# GreyMatter — AI-Powered Learning Platform (POC)

A full-stack proof-of-concept demonstrating an AI-powered content platform with real-time web search, LLM-based content generation, personalized recommendations, and admin moderation.

## 🎯 Features

### User Features
- **AI News Search**: Search and get AI-summarized news articles
- **Research Papers**: Search and get academic paper overviews
- **Learning Roadmaps**: Generate personalized learning paths
- **Interactive Quizzes**: Auto-generated quizzes with explanations
- **Skill-Level Customization**: Content adapted to Novice/Intermediate/Advanced levels
- **Feedback System**: Thumbs up/down with personalized recommendations
- **Trending Topics**: See what others are learning

### Admin Features
- **Content Moderation**: Review all AI-generated content before publishing
- **Approve/Reject/Edit**: Full editorial control
- **Filtering**: Filter by content type and status
- **Statistics Dashboard**: Track content approval rates

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI 0.111.0
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: SQLAlchemy 2.0.29
- **AI Integration**: 
  - OpenAI GPT-4o for content generation
  - Perplexity API for web search
- **Authentication**: Bearer token (admin)

### Frontend
- **Framework**: React 18.2.0 + TypeScript 5.5.2
- **Build Tool**: Vite 5.3.1
- **Styling**: Inline CSS (POC - ready for Tailwind/styled-components)
- **State Management**: React hooks
- **API Client**: Fetch API with TypeScript types

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- OpenAI API Key (for GPT-4o)
- Perplexity API Key (for web search)

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DB_URL=sqlite:///./gm_poc.db
ADMIN_TOKEN=your_secure_admin_token_here
PERPLEXITY_API_KEY=your_perplexity_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
ALLOW_MOCKS=false
EOF

# Start the server
uvicorn app.main:app --reload
```

The backend will be available at:
- API: http://localhost:8000/api
- Docs: http://localhost:8000/docs

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at http://localhost:5173

### 3. Access the Application

1. Open http://localhost:5173 in your browser
2. Try the different tabs:
   - **News**: Search for "AI updates"
   - **Research**: Search for "transformer architecture"
   - **Learn**: Generate a roadmap for "Machine Learning"
   - **Admin**: Use token to moderate content

## 📁 Project Structure

```
greymatter-poc/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application
│   │   ├── db.py                # Database configuration
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── security.py          # Authentication
│   │   ├── routers/
│   │   │   ├── user.py          # User endpoints
│   │   │   └── admin.py         # Admin endpoints
│   │   └── services/
│   │       ├── orchestrator.py  # Content generation logic
│   │       ├── providers.py     # API integrations
│   │       └── personalization.py # Recommendation engine
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Main application
│   │   ├── main.tsx             # Entry point
│   │   ├── types.ts             # TypeScript types
│   │   ├── components/
│   │   │   └── AdminPanel.tsx   # Admin interface
│   │   └── lib/
│   │       └── api.ts           # API client
│   ├── package.json
│   └── README.md
└── README.md
```

## 🔑 Environment Variables

### Backend (.env)

```bash
# Database
DB_URL=sqlite:///./gm_poc.db

# Authentication
ADMIN_TOKEN=changeme-admin-token

# API Keys
PERPLEXITY_API_KEY=pplx-xxxxx
OPENAI_API_KEY=sk-xxxxx

# Development
ALLOW_MOCKS=false  # Set to true to use mock data
```

### Getting API Keys

1. **OpenAI GPT-4o**: https://platform.openai.com/api-keys
2. **Perplexity**: https://www.perplexity.ai/settings/api

## 🧪 Development Mode

For development without API keys, set `ALLOW_MOCKS=true` in backend `.env`:

```bash
ALLOW_MOCKS=true
```

This will use mock data for all API calls, allowing you to test the UI and workflows without API costs.

## 📊 Database Schema

### ContentItem
- Stores all generated content (news, research, roadmaps, quizzes)
- Status: pending → approved/rejected
- Supports skill-level filtering

### Feedback
- User feedback (thumbs up/down)
- Used for personalization

## 🎨 UI Features

- **Loading States**: Spinners during API calls
- **Error Handling**: User-friendly error messages
- **Responsive Design**: Works on desktop and tablet
- **Status Badges**: Visual indicators for content status
- **Feedback Buttons**: Thumbs up/down on all content
- **Trending Topics**: Clickable trending topics
- **Admin Moderation**: Master-detail layout for efficient review

## 🔒 Security Considerations

⚠️ **This is a POC - NOT production-ready**

For production deployment:
1. Implement JWT-based authentication
2. Add rate limiting
3. Use PostgreSQL with proper indexing
4. Enable HTTPS
5. Add input sanitization
6. Implement proper RBAC
7. Use secrets management (AWS Secrets Manager, etc.)
8. Add API request/response logging
9. Implement CSRF protection
10. Add security headers

## 📈 Roadmap to Production

- [ ] User authentication (OAuth2)
- [ ] Payment integration
- [ ] Vector database for semantic search
- [ ] Redis caching
- [ ] Celery for async tasks
- [ ] Monitoring (Sentry, DataDog)
- [ ] CI/CD pipeline
- [ ] Docker containerization
- [ ] Kubernetes deployment
- [ ] Unit and E2E tests

## 🐛 Troubleshooting

### Backend won't start
- Check Python version: `python --version` (needs 3.9+)
- Verify all environment variables are set
- Check if port 8000 is available

### Frontend won't connect to backend
- Verify backend is running on port 8000
- Check CORS settings in `backend/app/main.py`
- Verify API_BASE in `frontend/src/lib/api.ts`

### API keys not working
- Verify keys are correct and active
- Check API usage limits
- Ensure `ALLOW_MOCKS=false` in backend `.env`

## 📝 License

Proprietary - GreyMatter POC

## 👥 Contact

For questions or demo requests, please contact the development team.
