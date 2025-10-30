# POC Test Checklist ✅

Use this checklist to verify all features are working correctly.

---

## 🚀 Quick Setup & Start

### 1. Backend (Terminal 1)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env for mock mode (no API keys needed)
cat > .env << 'EOF'
DB_URL=sqlite:///./gm_poc.db
ADMIN_TOKEN=demo-token
ALLOW_MOCKS=true
EOF

uvicorn app.main:app --reload
```
✅ **Expected**: Server starts on http://localhost:8000
✅ **Verify**: Visit http://localhost:8000/docs (should show API documentation)

### 2. Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
✅ **Expected**: Server starts on http://localhost:5173
✅ **Verify**: Visit http://localhost:5173 (should show the app)

---

## ✅ REQUIREMENT 1: Input Query Field

### Test 1.1: News Search Input
1. Open http://localhost:5173
2. You should see "NEWS" tab (already selected)
3. Look for search input with placeholder "Search for AI news..."
4. Look for skill level dropdown (should show "Novice")

**Expected:** ✅
- [ ] Search input visible
- [ ] Skill level selector visible
- [ ] Search button visible

### Test 1.2: Learning Path Input
1. Click "LEARN" tab
2. Look for input with placeholder "Enter a topic to learn..."
3. See two buttons: "Roadmap" and "Quiz"

**Expected:** ✅
- [ ] Topic input visible
- [ ] Both buttons visible
- [ ] Skill level selector working

### Test 1.3: Research Input
1. Click "RESEARCH" tab
2. Look for search input with placeholder "Search for research papers..."

**Expected:** ✅
- [ ] Search input visible
- [ ] Search button visible

**REQUIREMENT 1: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 2: Perplexity Search API Integration

### Test 2.1: Check API Integration (Code)
```bash
# Check if Perplexity integration exists
cat backend/app/services/providers.py | grep -A 5 "perplexity_search"
```

**Expected:** ✅
- [ ] Function `perplexity_search` exists
- [ ] Uses `PERPLEXITY_API_KEY`
- [ ] Has fallback to mock data

### Test 2.2: Test Search (Mock Mode)
1. In NEWS tab, search for "AI updates"
2. Click "Search" button
3. Wait for results

**Expected:** ✅
- [ ] Loading spinner appears
- [ ] Results appear (3 mock results)
- [ ] Each result has: title, source URL, summary

### Test 2.3: Verify API Call Structure
```bash
# Check API endpoint
curl http://localhost:8000/docs | grep "search/news"
```

**Expected:** ✅
- [ ] `/api/search/news` endpoint exists

**REQUIREMENT 2: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 3: LLM Content Generation

### Test 3.1: Check GPT-4o Integration (Code)
```bash
# Check OpenAI integration
cat backend/app/services/providers.py | grep -A 5 "llm_generate"
```

**Expected:** ✅
- [ ] Function `llm_generate` exists
- [ ] Uses OpenAI client
- [ ] Model: "gpt-4o"

### Test 3.2: Test Summarization
1. NEWS tab → Search "AI updates"
2. Check results for summaries

**Expected:** ✅
- [ ] Summary text present
- [ ] Summary in generated_json field

### Test 3.3: Test Quiz Generation
1. LEARN tab → Enter "Python"
2. Click "Quiz" button
3. Wait for results

**Expected:** ✅
- [ ] Quiz appears with 5 questions
- [ ] Each question has 4 choices
- [ ] Correct answer highlighted (green)
- [ ] Explanation shown

### Test 3.4: Test Roadmap Generation
1. LEARN tab → Enter "Machine Learning"
2. Click "Roadmap" button
3. Wait for results

**Expected:** ✅
- [ ] Roadmap appears with 4-6 sections
- [ ] Each section has title
- [ ] Each section has bullet points

### Test 3.5: Test Skill Level Adaptation
1. Change skill level to "Advanced"
2. Generate new roadmap
3. Compare with "Novice" version

**Expected:** ✅
- [ ] Content adapts to skill level
- [ ] Advanced uses more technical terms

**REQUIREMENT 3: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 4: Structured Visual Layouts

### Test 4.1: Tab Navigation
1. Click each tab: NEWS, RESEARCH, LEARN, ADMIN
2. Verify smooth switching

**Expected:** ✅
- [ ] All 4 tabs visible
- [ ] Active tab highlighted (blue)
- [ ] Content changes per tab

### Test 4.2: News Layout
1. NEWS tab with results loaded
2. Check card layout

**Expected:** ✅
- [ ] Cards have borders and shadows
- [ ] Status badges visible (color-coded)
- [ ] Source links work
- [ ] Content is readable

### Test 4.3: Research Layout
1. RESEARCH tab → Search "transformers"
2. Check results layout

**Expected:** ✅
- [ ] Similar card layout to news
- [ ] Paper links visible
- [ ] Overview text formatted

### Test 4.4: Learning Layout
1. LEARN tab → Generate roadmap
2. Check section layout

**Expected:** ✅
- [ ] Sections clearly separated
- [ ] Titles bold and visible
- [ ] Bullet points indented
- [ ] Professional styling

### Test 4.5: Quiz Layout
1. LEARN tab → Generate quiz
2. Check question layout

**Expected:** ✅
- [ ] Questions numbered
- [ ] Choices in list format
- [ ] Correct answer has checkmark
- [ ] Explanation in blue box

**REQUIREMENT 4: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 5: Admin Review Panel

### Test 5.1: Admin Access
1. Click "ADMIN" tab
2. See token input field
3. Enter: `demo-token`
4. Click "Refresh"

**Expected:** ✅
- [ ] Admin panel loads
- [ ] Items list appears
- [ ] No auth errors

### Test 5.2: Filter Content
1. Change "All kinds" to "news"
2. Change "All status" to "pending"
3. Check filtered results

**Expected:** ✅
- [ ] Only news items shown
- [ ] Only pending status shown
- [ ] Filter works correctly

### Test 5.3: Review Item
1. Click any item from the list
2. Check detail view on right side

**Expected:** ✅
- [ ] Detail view appears
- [ ] Status dropdown visible
- [ ] Generated JSON shown (collapsible)
- [ ] Edit notes textarea visible

### Test 5.4: Approve Content
1. Select an item
2. Change status dropdown to "Approved"
3. Click "Save Changes"

**Expected:** ✅
- [ ] Save button works
- [ ] Item updates in list
- [ ] Status badge changes to green

### Test 5.5: Reject Content
1. Select another item
2. Change status to "Rejected"
3. Add note: "Not relevant"
4. Click "Save Changes"

**Expected:** ✅
- [ ] Item updates
- [ ] Status badge changes to red
- [ ] Note saved

### Test 5.6: Edit Notes
1. Select an item
2. Add text in "Admin Edits / Notes"
3. Save

**Expected:** ✅
- [ ] Notes field saves
- [ ] Notes persist after refresh

**REQUIREMENT 5: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 6: Personalization Logic

### Test 6.1: Skill Selection
1. Change skill level to "Intermediate"
2. Generate any content
3. Change to "Advanced"
4. Generate again

**Expected:** ✅
- [ ] Skill selector works
- [ ] Content adapts to skill level
- [ ] Changes persist across tabs

### Test 6.2: Feedback System
1. NEWS tab → Load results
2. Click "👍 Helpful" on a result
3. Check console/network tab

**Expected:** ✅
- [ ] Feedback button works
- [ ] POST to /api/feedback
- [ ] No errors shown

### Test 6.3: Trending Topics
1. After giving feedback, check top of page
2. Look for "🔥 Trending:" section

**Expected:** ✅
- [ ] Trending topics appear (if feedback exists)
- [ ] Topics are clickable
- [ ] Clicking fills search/topic input

### Test 6.4: Similar Content (Backend)
1. Check feedback response in network tab
2. Look for `similar_content` array

**Expected:** ✅
- [ ] Response includes similar items
- [ ] Similar items have id, title, kind

### Test 6.5: Preference API
```bash
# Test preferences endpoint
curl http://localhost:8000/api/personalization/preferences
```

**Expected:** ✅
- [ ] Returns JSON with preferences
- [ ] Shows preferred_content_types
- [ ] Shows total_positive/total_negative

**REQUIREMENT 6: [ ] PASS / [ ] FAIL**

---

## ✅ REQUIREMENT 7: Diverse Content Handling

### Test 7.1: News Summaries
1. NEWS tab → Search "AI"
2. Verify results

**Expected:** ✅
- [ ] Returns news items
- [ ] Has summaries
- [ ] Has source URLs

### Test 7.2: Research Overviews
1. RESEARCH tab → Search "neural networks"
2. Verify results

**Expected:** ✅
- [ ] Returns research papers
- [ ] Has overviews
- [ ] Has paper URLs

### Test 7.3: Quizzes
1. LEARN tab → Enter "JavaScript"
2. Click "Quiz"

**Expected:** ✅
- [ ] Returns quiz
- [ ] 5 questions
- [ ] MCQ format
- [ ] Has explanations

### Test 7.4: Study Plans (Roadmaps)
1. LEARN tab → Enter "Web Development"
2. Click "Roadmap"

**Expected:** ✅
- [ ] Returns roadmap
- [ ] Multiple sections
- [ ] Structured layout
- [ ] Progressive difficulty

### Test 7.5: Database Storage
```bash
# Check database
sqlite3 backend/gm_poc.db "SELECT kind, COUNT(*) FROM content_items GROUP BY kind;"
```

**Expected:** ✅
- [ ] Shows counts for: news, research, roadmap, quiz
- [ ] All types stored correctly

### Test 7.6: Admin View All Types
1. ADMIN tab
2. Filter by each kind: news, research, roadmap, quiz
3. Verify each type appears

**Expected:** ✅
- [ ] All 4 content types filterable
- [ ] Each type displays correctly
- [ ] Generated JSON valid for each type

**REQUIREMENT 7: [ ] PASS / [ ] FAIL**

---

## 🎯 FINAL VERIFICATION

### All Requirements Summary
- [ ] Requirement 1: Input Query Field → **PASS/FAIL**
- [ ] Requirement 2: Perplexity API → **PASS/FAIL**
- [ ] Requirement 3: LLM Generation → **PASS/FAIL**
- [ ] Requirement 4: Visual Layouts → **PASS/FAIL**
- [ ] Requirement 5: Admin Panel → **PASS/FAIL**
- [ ] Requirement 6: Personalization → **PASS/FAIL**
- [ ] Requirement 7: Diverse Content → **PASS/FAIL**

### Code Quality Checks
```bash
# Check for linting errors
cd frontend && npm run build
cd ../backend && python -m py_compile app/**/*.py
```

**Expected:** ✅
- [ ] Frontend builds without errors
- [ ] Backend has no syntax errors

### Additional Checks
- [ ] Loading spinners appear during operations
- [ ] Error messages display correctly
- [ ] No console errors in browser
- [ ] API docs accessible at /docs
- [ ] All tabs functional
- [ ] Responsive on different screen sizes

---

## 🚀 Ready for Real APIs?

### Switch to Real API Mode
```bash
# Edit backend/.env
ALLOW_MOCKS=false
OPENAI_API_KEY=sk-your-actual-key
PERPLEXITY_API_KEY=pplx-your-actual-key

# Restart backend
uvicorn app.main:app --reload
```

### Test with Real APIs
1. Search for current AI news → Get real results
2. Generate quiz → Get unique questions
3. Generate roadmap → Get detailed plan
4. Verify quality of responses

**Expected:** ✅
- [ ] Real search results from Perplexity
- [ ] High-quality summaries from GPT-4o
- [ ] Varied quiz questions
- [ ] Detailed roadmaps

---

## ✅ OVERALL STATUS

**Total Tests:** 30+
**Passed:** _____ / 30+
**Failed:** _____ / 30+

**FINAL VERDICT:**
- [ ] ✅ ALL REQUIREMENTS MET - READY FOR DEMO
- [ ] ⚠️ MINOR ISSUES - NEEDS FIXES
- [ ] ❌ MAJOR ISSUES - NOT READY

---

## 📝 Notes

Add any issues or observations here:

```
_________________________________________
_________________________________________
_________________________________________
```

---

**Testing Complete!** 🎉

If all tests pass, the POC is ready for client demonstration.

