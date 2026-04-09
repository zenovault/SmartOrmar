from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


# --- Auth ---
class Token(BaseModel):
    access_token: str
    token_type: str


class UserCreate(BaseModel):
    username: str
    password: str


# --- Wardrobe ---
class DetectedItem(BaseModel):
    id: str
    category: str
    confidence: float
    image_base64: str
    bbox: List[float]
    needs_review: bool = False
    color_dominant: Optional[str] = None


class ScanResponse(BaseModel):
    items: List[DetectedItem]


class WardrobeItemCreate(BaseModel):
    scan_id: str          # UUID returned from scan — used as filename
    category: str
    subcategory: Optional[str] = None
    color_dominant: Optional[str] = None
    season_tag: Optional[str] = None
    source: str = "scan"


class WardrobeItemOut(BaseModel):
    id: int
    category: str
    subcategory: Optional[str]
    color_dominant: Optional[str]
    season_tag: Optional[str]
    image_path: str
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Outfits ---
class OutfitCreate(BaseModel):
    name: str
    item_ids: List[int]


class OutfitOut(BaseModel):
    id: int
    name: str
    item_ids: List[int]
    created_at: datetime

    class Config:
        from_attributes = True


# --- Shop ---
class ShopItemOut(BaseModel):
    id: int
    brand: str
    name: str
    price_rsd: int
    category: str
    image_url: Optional[str]
    product_url: Optional[str]
    cached_image_path: Optional[str]

    class Config:
        from_attributes = True


# --- AI Suggestions ---
class SuggestRequest(BaseModel):
    occasion: str
    weather: str
    preferred_categories: Optional[List[str]] = []


class SuggestedOutfit(BaseModel):
    name: str
    items: List[int]
    reasoning: str


class SuggestResponse(BaseModel):
    outfits: List[SuggestedOutfit]
    fallback: bool = False
    message: Optional[str] = None
