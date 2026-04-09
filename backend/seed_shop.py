"""Run once to populate shop_items table: python seed_shop.py"""
from database import SessionLocal, engine
from models import Base, ShopItem

Base.metadata.create_all(bind=engine)

ITEMS = [
    # Zara RS — tops
    ("Zara RS", "Bela pamučna majica", 2499, "tops", "https://placehold.co/300x400/f5f5f5/333?text=Majica", "https://zara.com"),
    ("Zara RS", "Prugasta košulja", 3999, "tops", "https://placehold.co/300x400/e8e8e8/333?text=Košulja", "https://zara.com"),
    ("Zara RS", "Svileni top", 4999, "tops", "https://placehold.co/300x400/ffd6e7/333?text=Top", "https://zara.com"),
    # Zara RS — bottoms
    ("Zara RS", "Slim farmerke", 5999, "bottoms", "https://placehold.co/300x400/5b7fa6/fff?text=Farmerke", "https://zara.com"),
    ("Zara RS", "Crne pantalone", 4499, "bottoms", "https://placehold.co/300x400/222/fff?text=Pantalone", "https://zara.com"),
    ("Zara RS", "Midi suknja", 3999, "bottoms", "https://placehold.co/300x400/d4a5a5/333?text=Suknja", "https://zara.com"),
    # Zara RS — dresses
    ("Zara RS", "Cvjetna haljina", 6999, "dresses", "https://placehold.co/300x400/ffb3c6/333?text=Haljina", "https://zara.com"),
    ("Zara RS", "Crna večernja haljina", 8999, "dresses", "https://placehold.co/300x400/111/fff?text=Haljina", "https://zara.com"),
    # Zara RS — outerwear
    ("Zara RS", "Kožna jakna", 12999, "outerwear", "https://placehold.co/300x400/3d2b1f/fff?text=Jakna", "https://zara.com"),
    ("Zara RS", "Trench mantil", 9999, "outerwear", "https://placehold.co/300x400/c8a96e/fff?text=Mantil", "https://zara.com"),
    # Zara RS — footwear
    ("Zara RS", "Kožne cipele", 8999, "footwear", "https://placehold.co/300x400/4a3728/fff?text=Cipele", "https://zara.com"),
    ("Zara RS", "Sandale", 4999, "footwear", "https://placehold.co/300x400/f0d9b5/333?text=Sandale", "https://zara.com"),
    # Zara RS — accessories
    ("Zara RS", "Kožna tašna", 6999, "accessories", "https://placehold.co/300x400/8b6914/fff?text=Tašna", "https://zara.com"),
    ("Zara RS", "Svileni šal", 3999, "accessories", "https://placehold.co/300x400/c084fc/fff?text=Šal", "https://zara.com"),
    ("Zara RS", "Kožni kaiš", 2999, "accessories", "https://placehold.co/300x400/6b3a2a/fff?text=Kaiš", "https://zara.com"),

    # Reserved — tops
    ("Reserved", "Oversized majica", 1999, "tops", "https://placehold.co/300x400/e2e8f0/333?text=Majica", "https://reserved.com"),
    ("Reserved", "Basic beli top", 1499, "tops", "https://placehold.co/300x400/fff/333?text=Top", "https://reserved.com"),
    ("Reserved", "Karirano košulja", 2999, "tops", "https://placehold.co/300x400/b45309/fff?text=Košulja", "https://reserved.com"),
    # Reserved — bottoms
    ("Reserved", "Wide leg pantalone", 3999, "bottoms", "https://placehold.co/300x400/374151/fff?text=Pantalone", "https://reserved.com"),
    ("Reserved", "Mini suknja", 2499, "bottoms", "https://placehold.co/300x400/fca5a5/333?text=Suknja", "https://reserved.com"),
    ("Reserved", "Cargo pantalone", 3499, "bottoms", "https://placehold.co/300x400/556b2f/fff?text=Cargo", "https://reserved.com"),
    # Reserved — dresses
    ("Reserved", "Letnja haljina", 3999, "dresses", "https://placehold.co/300x400/fde68a/333?text=Haljina", "https://reserved.com"),
    ("Reserved", "Midi haljina", 4999, "dresses", "https://placehold.co/300x400/a78bfa/fff?text=Haljina", "https://reserved.com"),
    # Reserved — outerwear
    ("Reserved", "Bomber jakna", 5999, "outerwear", "https://placehold.co/300x400/1f2937/fff?text=Bomber", "https://reserved.com"),
    ("Reserved", "Puffer jakna", 7999, "outerwear", "https://placehold.co/300x400/1e40af/fff?text=Jakna", "https://reserved.com"),
    # Reserved — footwear
    ("Reserved", "Sneakers", 4999, "footwear", "https://placehold.co/300x400/f8fafc/333?text=Sneakers", "https://reserved.com"),
    ("Reserved", "Loaferi", 3999, "footwear", "https://placehold.co/300x400/44403c/fff?text=Loaferi", "https://reserved.com"),
    # Reserved — accessories
    ("Reserved", "Torbica", 2999, "accessories", "https://placehold.co/300x400/92400e/fff?text=Torbica", "https://reserved.com"),
    ("Reserved", "Zimska kapa", 1499, "accessories", "https://placehold.co/300x400/7c3aed/fff?text=Kapa", "https://reserved.com"),
    ("Reserved", "Narukvica", 999, "accessories", "https://placehold.co/300x400/d4af37/333?text=Narukvica", "https://reserved.com"),

    # H&M RS — tops
    ("H&M RS", "Basic majica", 999, "tops", "https://placehold.co/300x400/fafafa/333?text=Majica", "https://hm.com"),
    ("H&M RS", "Crop top", 1299, "tops", "https://placehold.co/300x400/fecdd3/333?text=Crop+top", "https://hm.com"),
    ("H&M RS", "Pamučna košulja", 1999, "tops", "https://placehold.co/300x400/bfdbfe/333?text=Košulja", "https://hm.com"),
    # H&M RS — bottoms
    ("H&M RS", "Boyfriend farmerke", 2999, "bottoms", "https://placehold.co/300x400/6b7280/fff?text=Farmerke", "https://hm.com"),
    ("H&M RS", "Bermuda kratke hlače", 1999, "bottoms", "https://placehold.co/300x400/d1fae5/333?text=Bermude", "https://hm.com"),
    ("H&M RS", "Pencil suknja", 2499, "bottoms", "https://placehold.co/300x400/1c1917/fff?text=Suknja", "https://hm.com"),
    # H&M RS — dresses
    ("H&M RS", "Pamučna sundress", 2999, "dresses", "https://placehold.co/300x400/fed7aa/333?text=Haljina", "https://hm.com"),
    ("H&M RS", "Karirana haljina", 3499, "dresses", "https://placehold.co/300x400/dc2626/fff?text=Haljina", "https://hm.com"),
    # H&M RS — outerwear
    ("H&M RS", "Denim jakna", 3999, "outerwear", "https://placehold.co/300x400/3b82f6/fff?text=Denim", "https://hm.com"),
    ("H&M RS", "Lagana jakna", 2999, "outerwear", "https://placehold.co/300x400/6ee7b7/333?text=Jakna", "https://hm.com"),
    # H&M RS — footwear
    ("H&M RS", "Ravne cipele", 2999, "footwear", "https://placehold.co/300x400/292524/fff?text=Cipele", "https://hm.com"),
    ("H&M RS", "Čizme", 4999, "footwear", "https://placehold.co/300x400/1c1917/fff?text=Čizme", "https://hm.com"),
    # H&M RS — accessories
    ("H&M RS", "Canvas torba", 1499, "accessories", "https://placehold.co/300x400/ecfdf5/333?text=Torba", "https://hm.com"),
    ("H&M RS", "Slamnati šešir", 1299, "accessories", "https://placehold.co/300x400/fef3c7/333?text=Šešir", "https://hm.com"),
    ("H&M RS", "Sunčane naočare", 1999, "accessories", "https://placehold.co/300x400/0f172a/fff?text=Naočare", "https://hm.com"),

    # Mango RS — tops
    ("Mango RS", "Satin bluza", 4999, "tops", "https://placehold.co/300x400/fce7f3/333?text=Bluza", "https://mango.com"),
    ("Mango RS", "Ribana majica", 2999, "tops", "https://placehold.co/300x400/fffbeb/333?text=Majica", "https://mango.com"),
    ("Mango RS", "Elegantna košulja", 5999, "tops", "https://placehold.co/300x400/f0fdf4/333?text=Košulja", "https://mango.com"),
    # Mango RS — bottoms
    ("Mango RS", "Pantalone visokog struka", 5999, "bottoms", "https://placehold.co/300x400/0c0a09/fff?text=Pantalone", "https://mango.com"),
    ("Mango RS", "Culottes", 4499, "bottoms", "https://placehold.co/300x400/6d28d9/fff?text=Culottes", "https://mango.com"),
    ("Mango RS", "Plisirana suknja", 4999, "bottoms", "https://placehold.co/300x400/fdf4ff/333?text=Suknja", "https://mango.com"),
    # Mango RS — dresses
    ("Mango RS", "Asimetrična haljina", 7999, "dresses", "https://placehold.co/300x400/0f172a/fff?text=Haljina", "https://mango.com"),
    ("Mango RS", "Wrap haljina", 6499, "dresses", "https://placehold.co/300x400/7f1d1d/fff?text=Haljina", "https://mango.com"),
    # Mango RS — outerwear
    ("Mango RS", "Vuneni kaput", 14999, "outerwear", "https://placehold.co/300x400/292524/fff?text=Kaput", "https://mango.com"),
    ("Mango RS", "Oversize blazer", 8999, "outerwear", "https://placehold.co/300x400/1e3a5f/fff?text=Blazer", "https://mango.com"),
    # Mango RS — footwear
    ("Mango RS", "Štikle cipele", 7999, "footwear", "https://placehold.co/300x400/1c1917/fff?text=Štikle", "https://mango.com"),
    ("Mango RS", "Mule papuče", 4999, "footwear", "https://placehold.co/300x400/d6d3d1/333?text=Mule", "https://mango.com"),
    # Mango RS — accessories
    ("Mango RS", "Strukturna tašna", 8999, "accessories", "https://placehold.co/300x400/713f12/fff?text=Tašna", "https://mango.com"),
    ("Mango RS", "Dugačka ogrlica", 2999, "accessories", "https://placehold.co/300x400/d4af37/333?text=Ogrlica", "https://mango.com"),
    ("Mango RS", "Oversized naočare", 2499, "accessories", "https://placehold.co/300x400/0c0a09/fff?text=Naočare", "https://mango.com"),
]

if __name__ == "__main__":
    db = SessionLocal()
    existing = db.query(ShopItem).count()
    if existing > 0:
        print(f"Već postoji {existing} stavki u shop_items. Preskačem.")
    else:
        for brand, name, price, cat, img_url, prod_url in ITEMS:
            db.add(ShopItem(brand=brand, name=name, price_rsd=price, category=cat,
                            image_url=img_url, product_url=prod_url))
        db.commit()
        print(f"Dodato {len(ITEMS)} shop stavki.")
    db.close()
