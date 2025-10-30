
from sqlalchemy import Column, Integer, String, Text, DateTime, CheckConstraint
from sqlalchemy.sql import func
from .db import Base

class ContentItem(Base):
    __tablename__ = "content_items"
    id = Column(Integer, primary_key=True, index=True)
    kind = Column(String, nullable=False)  # news|research|roadmap|quiz
    query = Column(Text)
    topic = Column(Text)
    skill_level = Column(String, default="Novice")
    source_url = Column(Text)
    title = Column(Text)
    generated_json = Column(Text)  # store LLM output as JSON
    edits = Column(Text)
    status = Column(String, default="pending")  # pending|approved|rejected
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("status in ('pending','approved','rejected')"),
    )

class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True, index=True)
    item_id = Column(Integer, nullable=False, index=True)
    vote = Column(Integer)  # -1 or 1
    created_at = Column(DateTime(timezone=True), server_default=func.now())
