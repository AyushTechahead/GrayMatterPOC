
from pydantic import BaseModel
from typing import Optional, Literal
import json

class ContentItemOut(BaseModel):
    id: int
    kind: Literal["news","research","roadmap","quiz"]
    title: Optional[str] = None
    source_url: Optional[str] = None
    skill_level: str
    status: Literal["pending","approved","rejected"]
    generated_json: str
    edits: Optional[str] = None

    class Config:
        from_attributes = True

class ContentItemUpdate(BaseModel):
    status: Optional[Literal["pending","approved","rejected"]] = None
    edits: Optional[str] = None
