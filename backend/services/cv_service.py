import io
import os
import uuid
import base64
import tempfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

STORAGE_DIR = Path("storage/wardrobe")
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

_model = None

COCO_TO_CATEGORY = {
    "tie": "accessories",
    "handbag": "accessories",
    "backpack": "accessories",
    "umbrella": "accessories",
    "suitcase": "accessories",
}

COLOR_MAP = {
    "crna": (10, 10, 10),
    "bela": (245, 245, 245),
    "siva": (130, 130, 130),
    "crvena": (210, 30, 30),
    "plava": (30, 80, 210),
    "zelena": (30, 155, 30),
    "žuta": (235, 215, 25),
    "narandžasta": (235, 125, 20),
    "ljubičasta": (135, 30, 175),
    "roze": (235, 125, 175),
    "braon": (115, 65, 25),
    "bež": (205, 185, 145),
    "tamnoplava": (20, 30, 100),
}


def _get_model():
    global _model
    if _model is None:
        from ultralytics import YOLO
        _model = YOLO("yolov8n-seg.pt")
    return _model


def _dominant_color(pixels_rgb: np.ndarray) -> str:
    if len(pixels_rgb) == 0:
        return "nepoznato"
    mean = pixels_rgb.mean(axis=0).astype(int)
    r, g, b = int(mean[0]), int(mean[1]), int(mean[2])
    return min(
        COLOR_MAP.items(),
        key=lambda c: (r - c[1][0]) ** 2 + (g - c[1][1]) ** 2 + (b - c[1][2]) ** 2,
    )[0]


def _aspect_category(w: float, h: float) -> str:
    ratio = h / max(w, 1)
    if ratio > 1.8:
        return "bottoms"
    if ratio > 1.2:
        return "dresses"
    return "tops"


def _encode_png(arr: np.ndarray) -> str:
    buf = io.BytesIO()
    mode = "RGBA" if arr.shape[2] == 4 else "RGB"
    Image.fromarray(arr, mode).save(buf, "PNG")
    return base64.b64encode(buf.getvalue()).decode()


async def process_scan(image_bytes: bytes) -> list[dict]:
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
        tmp.write(image_bytes)
        tmp_path = tmp.name

    try:
        model = _get_model()
        results = model(tmp_path, verbose=False)[0]
        orig = np.array(Image.open(tmp_path).convert("RGB"))
        h, w = orig.shape[:2]
        items = []

        if results.masks is None or len(results.masks) == 0:
            item_id = str(uuid.uuid4())
            out_path = STORAGE_DIR / f"{item_id}.png"
            Image.fromarray(orig).save(out_path)
            items.append({
                "id": item_id,
                "category": "tops",
                "confidence": 0.3,
                "image_base64": _encode_png(orig),
                "bbox": [0.0, 0.0, float(w), float(h)],
                "needs_review": True,
                "color_dominant": _dominant_color(orig.reshape(-1, 3)),
            })
            return items

        for box, mask, conf, cls_id in zip(
            results.boxes.xyxy.cpu().numpy(),
            results.masks.data.cpu().numpy(),
            results.boxes.conf.cpu().numpy(),
            results.boxes.cls.cpu().numpy(),
        ):
            class_name = results.names[int(cls_id)]
            confidence = float(conf)
            category = COCO_TO_CATEGORY.get(class_name) or _aspect_category(
                box[2] - box[0], box[3] - box[1]
            )

            mask_full = cv2.resize(mask, (w, h)) > 0.5
            rgba = np.zeros((h, w, 4), dtype=np.uint8)
            rgba[:, :, :3] = orig
            rgba[:, :, 3] = (mask_full * 255).astype(np.uint8)

            x1, y1, x2, y2 = (
                max(0, int(box[0])), max(0, int(box[1])),
                min(w, int(box[2])), min(h, int(box[3])),
            )
            cropped = rgba[y1:y2, x1:x2]
            visible = orig[y1:y2, x1:x2][mask_full[y1:y2, x1:x2]]

            item_id = str(uuid.uuid4())
            Image.fromarray(cropped, "RGBA").save(STORAGE_DIR / f"{item_id}.png")

            items.append({
                "id": item_id,
                "category": category,
                "confidence": confidence,
                "image_base64": _encode_png(cropped),
                "bbox": [float(x1), float(y1), float(x2), float(y2)],
                "needs_review": confidence < 0.6,
                "color_dominant": _dominant_color(visible) if len(visible) else "nepoznato",
            })

        return items
    finally:
        os.unlink(tmp_path)
