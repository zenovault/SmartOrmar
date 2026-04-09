from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from auth import get_current_user
from models import WardrobeItem
from services.cv_service import process_scan
import schemas

router = APIRouter(prefix="/api/wardrobe", tags=["wardrobe"])

MAX_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/scan", response_model=schemas.ScanResponse)
async def scan_image(
    file: UploadFile = File(...),
    _user=Depends(get_current_user),
):
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail="Podržani formati: JPEG, PNG, WebP")
    data = await file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="Slika je prevelika (max 10MB)")
    items = await process_scan(data)
    return {"items": items}


@router.get("/items", response_model=List[schemas.WardrobeItemOut])
def get_items(
    category: Optional[str] = None,
    season: Optional[str] = None,
    color: Optional[str] = None,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(WardrobeItem)
    if category:
        q = q.filter(WardrobeItem.category == category)
    if season:
        q = q.filter(WardrobeItem.season_tag == season)
    if color:
        q = q.filter(WardrobeItem.color_dominant == color)
    return q.order_by(WardrobeItem.created_at.desc()).all()


@router.post("/items", response_model=schemas.WardrobeItemOut)
def add_item(
    item: schemas.WardrobeItemCreate,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    image_path = f"storage/wardrobe/{item.scan_id}.png"
    db_item = WardrobeItem(
        category=item.category,
        subcategory=item.subcategory,
        color_dominant=item.color_dominant,
        season_tag=item.season_tag,
        image_path=image_path,
        source=item.source,
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/items/{item_id}", status_code=204)
def delete_item(
    item_id: int,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(WardrobeItem).filter(WardrobeItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Stavka nije pronađena")
    db.delete(item)
    db.commit()
