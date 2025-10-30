
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Optional
from .. import models

class PersonalizationService:
    """
    Service to provide personalized content recommendations based on user feedback.
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_user_preferences(self, user_id: Optional[int] = None) -> Dict[str, any]:
        """
        Analyze user feedback to understand preferences.
        For POC, we'll use aggregate feedback since we don't have user accounts yet.
        """
        # Get feedback statistics
        positive_feedback = self.db.query(models.Feedback).filter(
            models.Feedback.vote == 1
        ).all()
        
        negative_feedback = self.db.query(models.Feedback).filter(
            models.Feedback.vote == -1
        ).all()
        
        # Analyze which content types get positive feedback
        preferred_types = {}
        disliked_types = {}
        
        for fb in positive_feedback:
            item = self.db.get(models.ContentItem, fb.item_id)
            if item:
                preferred_types[item.kind] = preferred_types.get(item.kind, 0) + 1
        
        for fb in negative_feedback:
            item = self.db.get(models.ContentItem, fb.item_id)
            if item:
                disliked_types[item.kind] = disliked_types.get(item.kind, 0) + 1
        
        return {
            "preferred_content_types": preferred_types,
            "disliked_content_types": disliked_types,
            "total_positive": len(positive_feedback),
            "total_negative": len(negative_feedback)
        }
    
    def get_recommended_skill_level(self, topic: str) -> str:
        """
        Recommend skill level based on user's past interactions with similar topics.
        For now, defaults to intermediate if user has engaged with content before.
        """
        # Check if user has interacted with this topic before
        items = self.db.query(models.ContentItem).filter(
            models.ContentItem.topic.like(f"%{topic}%")
        ).all()
        
        if not items:
            return "Novice"
        
        # Check feedback on these items
        positive_count = 0
        for item in items:
            feedback = self.db.query(models.Feedback).filter(
                models.Feedback.item_id == item.id,
                models.Feedback.vote == 1
            ).count()
            positive_count += feedback
        
        if positive_count > 2:
            return "Advanced"
        elif positive_count > 0:
            return "Intermediate"
        
        return "Novice"
    
    def filter_by_preferences(self, items: List[models.ContentItem]) -> List[models.ContentItem]:
        """
        Reorder items based on user preferences.
        Items with positive feedback patterns get boosted.
        """
        if not items:
            return items
        
        # Get feedback scores for each item type
        preferences = self.get_user_preferences()
        preferred = preferences["preferred_content_types"]
        disliked = preferences["disliked_content_types"]
        
        # Score each item
        scored_items = []
        for item in items:
            score = 0
            score += preferred.get(item.kind, 0) * 2  # Positive feedback weight
            score -= disliked.get(item.kind, 0)  # Negative feedback weight
            
            # Boost approved items
            if item.status == "approved":
                score += 10
            
            scored_items.append((score, item))
        
        # Sort by score (descending)
        scored_items.sort(key=lambda x: x[0], reverse=True)
        
        return [item for score, item in scored_items]
    
    def get_similar_content(self, item_id: int, limit: int = 3) -> List[models.ContentItem]:
        """
        Find similar content based on the given item.
        """
        item = self.db.get(models.ContentItem, item_id)
        if not item:
            return []
        
        # Find items of the same kind and skill level
        similar = self.db.query(models.ContentItem).filter(
            models.ContentItem.id != item_id,
            models.ContentItem.kind == item.kind,
            models.ContentItem.skill_level == item.skill_level,
            models.ContentItem.status == "approved"
        ).order_by(desc(models.ContentItem.created_at)).limit(limit).all()
        
        return similar
    
    def should_show_content(self, item: models.ContentItem) -> bool:
        """
        Determine if content should be shown based on personalization rules.
        """
        # Always show approved content
        if item.status == "approved":
            return True
        
        # Check if similar content was heavily disliked
        similar_items = self.db.query(models.ContentItem).filter(
            models.ContentItem.kind == item.kind,
            models.ContentItem.skill_level == item.skill_level
        ).limit(10).all()
        
        negative_count = 0
        for similar in similar_items:
            negative_count += self.db.query(models.Feedback).filter(
                models.Feedback.item_id == similar.id,
                models.Feedback.vote == -1
            ).count()
        
        # If too much negative feedback on similar content, be cautious
        if negative_count > 5:
            return False
        
        return True
    
    def get_trending_topics(self, limit: int = 5) -> List[str]:
        """
        Get trending topics based on recent positive feedback.
        """
        # Get items with positive feedback from last 30 days
        from datetime import datetime, timedelta
        recent_date = datetime.utcnow() - timedelta(days=30)
        
        # Get items with positive feedback
        trending = self.db.query(
            models.ContentItem.topic,
            func.count(models.Feedback.id).label('feedback_count')
        ).join(
            models.Feedback,
            models.ContentItem.id == models.Feedback.item_id
        ).filter(
            models.Feedback.vote == 1,
            models.ContentItem.created_at >= recent_date,
            models.ContentItem.topic.isnot(None)
        ).group_by(
            models.ContentItem.topic
        ).order_by(
            desc('feedback_count')
        ).limit(limit).all()
        
        return [topic for topic, count in trending if topic]

