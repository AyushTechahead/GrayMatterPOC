
# GreyMatter Backend — POC

FastAPI backend with AI-powered content generation and admin moderation.

## Features

- **Web Search Integration**: Perplexity API for real-time web search
- **LLM Generation**: OpenAI GPT-4o for content summarization, quiz, and roadmap generation
- **Personalization**: Feedback-based recommendation system
- **Admin Panel**: Review and moderate AI-generated content
- **RESTful API**: FastAPI with automatic OpenAPI documentation

## Tech Stack

- FastAPI 0.111.0
- SQLAlchemy 2.0.29 (ORM)
- SQLite (dev) / PostgreSQL (production)
- OpenAI SDK 1.12.0
- Python 3.9+

## Quick Start

### 1. Setup Environment

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# Database Configuration
DB_URL=sqlite:///./gm_poc.db

# Admin Authentication
ADMIN_TOKEN=your_secure_admin_token_here

# API Keys
PERPLEXITY_API_KEY=your_perplexity_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Development Settings (set to false to use real APIs)
ALLOW_MOCKS=true
```

### 3. Run the Server

```bash
uvicorn app.main:app --reload
```

The API will be available at:
- **API**: http://localhost:8000/api
- **API Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DB_URL` | Database connection string | No | `sqlite:///./gm_poc.db` |
| `ADMIN_TOKEN` | Admin authentication token | No | `changeme-admin-token` |
| `PERPLEXITY_API_KEY` | Perplexity API key for web search | Yes (if ALLOW_MOCKS=false) | - |
| `OPENAI_API_KEY` | OpenAI API key for GPT-4o | Yes (if ALLOW_MOCKS=false) | - |
| `ALLOW_MOCKS` | Use mock data instead of real APIs | No | `true` |

## API Endpoints

### User Endpoints

- `POST /api/search/news` - Search and summarize AI news
- `POST /api/search/research` - Search and summarize research papers
- `POST /api/learn/roadmap` - Generate learning roadmap
- `POST /api/learn/quiz` - Generate quiz
- `POST /api/feedback` - Submit user feedback
- `GET /api/personalization/preferences` - Get user preferences
- `GET /api/personalization/trending` - Get trending topics

### Admin Endpoints (Requires Bearer Token)

- `GET /api/admin/items` - List all content items (with filters)
- `GET /api/admin/items/{id}` - Get specific item
- `PUT /api/admin/items/{id}` - Update item (approve/reject/edit)
- `GET /api/admin/stats` - Get content statistics

## Development

### Mock Mode

By default, `ALLOW_MOCKS=true` enables mock responses for development without API keys. Set to `false` to use real APIs.

### Database Migrations

The database schema is automatically created on startup. For production, consider using Alembic for migrations.

### Testing

```bash
pytest tests/
```

## Production Deployment

1. Set `ALLOW_MOCKS=false`
2. Use PostgreSQL instead of SQLite
3. Set strong `ADMIN_TOKEN`
4. Enable HTTPS
5. Add rate limiting
6. Configure proper CORS origins
7. Use environment-based secrets management

## License

Proprietary - GreyMatter POC
