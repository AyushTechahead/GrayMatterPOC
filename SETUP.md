# Quick Setup Guide

## Prerequisites
- Python 3.9+ installed
- Node.js 18+ installed
- OpenAI API key (optional for mock mode)
- Perplexity API key (optional for mock mode)

## Option 1: Quick Start (Mock Mode - No API Keys)

Perfect for testing the UI and workflows without API costs.

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env with mock mode
echo "DB_URL=sqlite:///./gm_poc.db
ADMIN_TOKEN=demo-admin-token
ALLOW_MOCKS=true" > .env

uvicorn app.main:app --reload
```

### Frontend
```bash
# Open new terminal
cd frontend
npm install
npm run dev
```

✅ Open http://localhost:5173 and start testing!

## Option 2: Full Setup (Real APIs)

For production demo with real AI generation.

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env with real API keys
cat > .env << 'EOF'
DB_URL=sqlite:///./gm_poc.db
ADMIN_TOKEN=demo-admin-token
PERPLEXITY_API_KEY=pplx-YOUR_KEY_HERE
OPENAI_API_KEY=sk-YOUR_KEY_HERE
ALLOW_MOCKS=false
EOF

# Edit .env and add your real API keys
# Get OpenAI key: https://platform.openai.com/api-keys
# Get Perplexity key: https://www.perplexity.ai/settings/api

uvicorn app.main:app --reload
```

### Frontend
```bash
# Open new terminal
cd frontend
npm install
npm run dev
```

✅ Open http://localhost:5173

## Verify Installation

1. Backend running: http://localhost:8000/docs (should show API documentation)
2. Frontend running: http://localhost:5173 (should show the app)
3. Admin token: `demo-admin-token`

## Test the Features

### 1. Test News Search
- Click "NEWS" tab
- Search for "AI updates"
- See results appear

### 2. Test Learning
- Click "LEARN" tab
- Enter "Machine Learning"
- Click "Roadmap" or "Quiz"

### 3. Test Admin Panel
- Click "ADMIN" tab
- Enter token: `demo-admin-token`
- Review pending items
- Approve or reject content

## Troubleshooting

### Backend won't start
```bash
# Check Python version (needs 3.9+)
python --version

# Make sure you're in venv
which python  # Should show path to venv

# Reinstall dependencies
pip install -r requirements.txt --upgrade
```

### Frontend won't start
```bash
# Check Node version (needs 18+)
node --version

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port already in use
```bash
# Backend on different port
uvicorn app.main:app --reload --port 8001

# Frontend on different port
npm run dev -- --port 5174
```

### Database locked error
```bash
# Remove database and restart
rm gm_poc.db
uvicorn app.main:app --reload
```

## API Keys (Optional)

### Get OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Sign up / Log in
3. Create new API key
4. Copy key and add to `.env`

### Get Perplexity API Key
1. Go to https://www.perplexity.ai/settings/api
2. Sign up / Log in
3. Generate API key
4. Copy key and add to `.env`

### Estimated Costs
- OpenAI GPT-4o: ~$0.01-0.05 per request
- Perplexity: ~$0.005 per search
- Demo testing: ~$1-5 total

## What's Next?

See `DEMO_GUIDE.md` for a complete demo script and feature walkthrough.

## Support

If you run into issues:
1. Check this guide first
2. See main `README.md`
3. Check `backend/README.md`
4. Review error messages in terminal

