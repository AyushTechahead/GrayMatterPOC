
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from ..services import orchestrator
from ..services.personalization import PersonalizationService
from ..db import SessionLocal
from .. import models, schemas

router = APIRouter(tags=["User"])

class NewsRequest(BaseModel):
    query: str = Field(..., min_length=2)
    skillLevel: Literal["Novice","Intermediate","Advanced"]="Novice"

class ResearchRequest(NewsRequest):
    pass

class LearnRequest(BaseModel):
    topic: str = Field(..., min_length=2)
    skillLevel: Literal["Novice","Intermediate","Advanced"]="Novice"

class FeedbackRequest(BaseModel):
    itemId: int
    kind: Literal["news","research","roadmap","quiz"]
    vote: Literal[-1,1]

@router.post("/search/news", response_model=List[schemas.ContentItemOut])
def search_news(req: NewsRequest):
    with SessionLocal() as db:
        results = orchestrator.generate_news(db, req.query, req.skillLevel)
        # Apply personalization
        personalization = PersonalizationService(db)
        personalized_results = personalization.filter_by_preferences(results)
        return personalized_results

@router.post("/search/research", response_model=List[schemas.ContentItemOut])
def search_research(req: ResearchRequest):
    with SessionLocal() as db:
        results = orchestrator.generate_research(db, req.query, req.skillLevel)
        # Apply personalization
        personalization = PersonalizationService(db)
        personalized_results = personalization.filter_by_preferences(results)
        return personalized_results

@router.post("/learn/roadmap", response_model=schemas.ContentItemOut)
def learn_roadmap(req: LearnRequest):
    with SessionLocal() as db:
        item = orchestrator.generate_roadmap(db, req.topic, req.skillLevel)
        return item

@router.post("/learn/quiz", response_model=schemas.ContentItemOut)
def learn_quiz(req: LearnRequest):
    with SessionLocal() as db:
        item = orchestrator.generate_quiz(db, req.topic, req.skillLevel)
        return item

@router.post("/feedback")
def feedback(req: FeedbackRequest):
    with SessionLocal() as db:
        item = db.get(models.ContentItem, req.itemId)
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        fb = models.Feedback(item_id=item.id, vote=req.vote)
        db.add(fb)
        db.commit()
        
        # Get personalized recommendations after feedback
        personalization = PersonalizationService(db)
        similar = personalization.get_similar_content(item.id, limit=3)
        
    return {
        "ok": True,
        "message": "Feedback recorded",
        "similar_content": [{"id": s.id, "title": s.title, "kind": s.kind} for s in similar]
    }

@router.get("/personalization/preferences")
def get_preferences():
    """Get user preferences based on feedback history"""
    with SessionLocal() as db:
        personalization = PersonalizationService(db)
        preferences = personalization.get_user_preferences()
        return preferences

@router.get("/personalization/trending")
def get_trending():
    """Get trending topics based on positive feedback"""
    with SessionLocal() as db:
        personalization = PersonalizationService(db)
        trending = personalization.get_trending_topics(limit=10)
        return {"trending": trending}

@router.get("/personalization/recommended-skill/{topic}")
def get_recommended_skill(topic: str):
    """Get recommended skill level for a topic based on user history"""
    with SessionLocal() as db:
        personalization = PersonalizationService(db)
        skill_level = personalization.get_recommended_skill_level(topic)
        return {"topic": topic, "recommended_skill_level": skill_level}
