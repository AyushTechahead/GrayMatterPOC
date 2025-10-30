
from fastapi import APIRouter, Depends, HTTPException, Header, Query
from typing import Optional, Literal, List
from ..db import SessionLocal
from .. import models, schemas
from ..security import verify_admin

router = APIRouter(tags=["Admin"])

@router.get("/items", response_model=List[schemas.ContentItemOut])
def list_items(
    kind: Optional[Literal["news","research","roadmap","quiz"]] = None,
    status: Optional[Literal["pending","approved","rejected"]] = None,
    token: str = Depends(verify_admin),
):
    with SessionLocal() as db:
        q = db.query(models.ContentItem)
        if kind:
            q = q.filter(models.ContentItem.kind == kind)
        if status:
            q = q.filter(models.ContentItem.status == status)
        q = q.order_by(models.ContentItem.created_at.desc())
        return [schemas.ContentItemOut.from_orm(i) for i in q.all()]

@router.get("/items/{item_id}", response_model=schemas.ContentItemOut)
def get_item(item_id: int, token: str = Depends(verify_admin)):
    with SessionLocal() as db:
        item = db.get(models.ContentItem, item_id)
        if not item:
            raise HTTPException(404, "Not found")
        return schemas.ContentItemOut.from_orm(item)

class UpdateBody(schemas.ContentItemUpdate):
    pass

@router.put("/items/{item_id}", response_model=schemas.ContentItemOut)
def update_item(item_id: int, body: UpdateBody, token: str = Depends(verify_admin)):
    with SessionLocal() as db:
        item = db.get(models.ContentItem, item_id)
        if not item:
            raise HTTPException(404, "Not found")
        if body.status:
            item.status = body.status
        if body.edits is not None:
            item.edits = body.edits
        db.add(item)
        db.commit()
        db.refresh(item)
        return schemas.ContentItemOut.from_orm(item)

@router.get("/stats")
def stats(token: str = Depends(verify_admin)):
    with SessionLocal() as db:
        total = db.query(models.ContentItem).count()
        approved = db.query(models.ContentItem).filter(models.ContentItem.status=="approved").count()
        pending = db.query(models.ContentItem).filter(models.ContentItem.status=="pending").count()
        rejected = db.query(models.ContentItem).filter(models.ContentItem.status=="rejected").count()
        return {"total": total, "approved": approved, "pending": pending, "rejected": rejected}
