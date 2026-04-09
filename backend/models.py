from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class WardrobeItem(Base):
    __tablename__ = "wardrobe_items"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, nullable=False)        # tops, bottoms, dresses, outerwear, footwear, accessories
    subcategory = Column(String, nullable=True)
    color_dominant = Column(String, nullable=True)
    season_tag = Column(String, nullable=True)
    image_path = Column(String, nullable=False)
    source = Column(String, default="scan")          # scan | manual
    created_at = Column(DateTime, default=datetime.utcnow)


class Outfit(Base):
    __tablename__ = "outfits"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    item_ids = Column(JSON, nullable=False)           # list of wardrobe_item ids
    created_at = Column(DateTime, default=datetime.utcnow)


class ShopItem(Base):
    __tablename__ = "shop_items"

    id = Column(Integer, primary_key=True, index=True)
    brand = Column(String, nullable=False)
    name = Column(String, nullable=False)
    price_rsd = Column(Integer, nullable=False)
    category = Column(String, nullable=False)
    image_url = Column(String, nullable=True)
    product_url = Column(String, nullable=True)
    cached_image_path = Column(String, nullable=True)
