from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from auth import get_current_user
from models import ShopItem
import schemas

router = APIRouter(prefix="/api/shop", tags=["shop"])


@router.get("/items", response_model=List[schemas.ShopItemOut])
def get_shop_items(
    category: Optional[str] = None,
    _user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(ShopItem)
    if category:
        q = q.filter(ShopItem.category == category)
    return q.order_by(ShopItem.brand, ShopItem.name).all()
