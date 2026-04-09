import json
import httpx

OLLAMA_URL = "http://localhost:11434/api/generate"
FALLBACK = "AI asistent trenutno nije dostupan. Pokušaj ponovo."


def _clean_json(raw: str) -> str:
    raw = raw.strip()
    if raw.startswith("```"):
        parts = raw.split("```")
        raw = parts[1] if len(parts) > 1 else raw
        if raw.startswith("json"):
            raw = raw[4:]
    return raw.strip()


async def suggest_outfits(items: list, occasion: str, weather: str) -> dict:
    items_json = json.dumps(items, ensure_ascii=False)
    base_prompt = (
        f"Ti si modni asistent za korisnike na Balkanu. "
        f"Garderoba: {items_json}. "
        f"Predloži 3 kompletne kombinacije za: {occasion}, vreme: {weather}. "
        f"Vrati SAMO validan JSON: "
        f'{{\"outfits\": [{{\"name\": \"...\", \"items\": [1,2], \"reasoning\": \"...\"}}]}}'
    )

    for attempt, prompt in enumerate([base_prompt, base_prompt + " ODGOVORI SAMO RAW JSON."]):
        try:
            async with httpx.AsyncClient(timeout=45) as client:
                resp = await client.post(OLLAMA_URL, json={
                    "model": "llama3",
                    "prompt": prompt,
                    "stream": False,
                })
                resp.raise_for_status()
                raw = _clean_json(resp.json()["response"])
                parsed = json.loads(raw)
                return {"outfits": parsed["outfits"], "fallback": False, "message": None}
        except Exception:
            if attempt == 1:
                break

    return {"outfits": [], "fallback": True, "message": FALLBACK}
