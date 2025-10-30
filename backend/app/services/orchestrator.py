
import os, json, time
from typing import List
from sqlalchemy.orm import Session
from .. import models
from .providers import perplexity_search, llm_generate

ALLOW_MOCKS = os.getenv("ALLOW_MOCKS", "true").lower() == "true"

SKILL_FLAVORS = {
    "Novice": "Explain like I'm new to the topic. Avoid jargon.",
    "Intermediate": "Assume decent familiarity; include key terms and tradeoffs.",
    "Advanced": "Be concise and technical; include citations and nuances."
}

def _persist(db: Session, kind: str, payload: dict, title: str = None, source_url: str = None, skill="Novice"):
    item = models.ContentItem(
        kind=kind,
        title=title or payload.get("title"),
        source_url=source_url,
        generated_json=json.dumps(payload, ensure_ascii=False),
        status="pending",
        skill_level=skill,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

def generate_news(db: Session, query: str, skill: str) -> List[dict]:
    articles = perplexity_search(query, domain="news")
    out = []
    for a in articles[:5]:
        summary = llm_generate(
            prompt=f"Summarize news for '{query}'. {SKILL_FLAVORS[skill]}\nSource: {a['url']}\nTitle: {a['title']}\nText: {a['snippet']}",
            task="news"
        )
        item = _persist(db, "news", {"title": a["title"], "summary": summary, "url": a["url"]}, a["title"], a["url"], skill)
        out.append(item)
    return out

def generate_research(db: Session, query: str, skill: str) -> List[dict]:
    papers = perplexity_search(query, domain="research")
    out = []
    for p in papers[:5]:
        overview = llm_generate(
            prompt=f"Provide a practical overview of paper for '{query}'. {SKILL_FLAVORS[skill]}\nURL: {p['url']}\nTitle: {p['title']}\nAbstract: {p['snippet']}",
            task="research"
        )
        item = _persist(db, "research", {"title": p["title"], "overview": overview, "url": p["url"]}, p["title"], p["url"], skill)
        out.append(item)
    return out

def generate_roadmap(db: Session, topic: str, skill: str):
    plan = llm_generate(
        prompt=f"Create a learning roadmap for '{topic}'. {SKILL_FLAVORS[skill]} Include 4-6 sections with bullet points.",
        task="roadmap"
    )
    return _persist(db, "roadmap", {"topic": topic, "roadmap": plan}, title=f"Roadmap: {topic}", skill=skill)

def generate_quiz(db: Session, topic: str, skill: str):
    quiz = llm_generate(
        prompt=f"Create a 5-question MCQ quiz with answers & brief explanations for '{topic}'. {SKILL_FLAVORS[skill]}",
        task="quiz"
    )
    return _persist(db, "quiz", {"topic": topic, "quiz": quiz}, title=f"Quiz: {topic}", skill=skill)
