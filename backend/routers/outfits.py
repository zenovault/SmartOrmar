from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth import get_current_user
from models import Outfit, WardrobeItem
from services.ai_service import suggest_outfits
import schemas

router = APIRouter(prefix="/api/outfits", tags=["outfits"])


@router.get("", response_model=List[schemas.OutfitOut])
def get_outfits(
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(Outfit).order_by(Outfit.created_at.desc()).all()


@router.post("", response_model=schemas.OutfitOut)
def create_outfit(
    outfit: schemas.OutfitCreate,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db_outfit = Outfit(name=outfit.name, item_ids=outfit.item_ids)
    db.add(db_outfit)
    db.commit()
    db.refresh(db_outfit)
    return db_outfit


@router.delete("/{outfit_id}", status_code=204)
def delete_outfit(
    outfit_id: int,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = db.query(Outfit).filter(Outfit.id == outfit_id).first()
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit nije pronađen")
    db.delete(outfit)
    db.commit()


@router.post("/suggest", response_model=schemas.SuggestResponse)
async def suggest(
    req: schemas.SuggestRequest,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = db.query(WardrobeItem).all()
    if not items:
        return {"outfits": [], "fallback": True, "message": "Ormar je prazan — dodaj garderobu prvo."}

    items_data = [
        {"id": i.id, "category": i.category, "color": i.color_dominant, "season": i.season_tag}
        for i in items
    ]
    if req.preferred_categories:
        items_data = [i for i in items_data if i["category"] in req.preferred_categories]

    return await suggest_outfits(items_data, req.occasion, req.weather)
