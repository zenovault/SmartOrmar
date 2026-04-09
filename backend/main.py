from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from database import engine, Base, get_db
from auth import authenticate_user, create_user, create_access_token
from routers import wardrobe, outfits, shop
import schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartOrmar API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/storage", StaticFiles(directory="storage"), name="storage")

app.include_router(wardrobe.router)
app.include_router(outfits.router)
app.include_router(shop.router)


@app.post("/api/auth/token", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Pogrešno korisničko ime ili lozinka",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return {"access_token": create_access_token({"sub": user.username}), "token_type": "bearer"}


@app.post("/api/auth/register", response_model=schemas.Token)
def register(
    body: schemas.UserCreate,
    db: Session = Depends(get_db),
):
    user, error = create_user(db, body.username, body.password)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return {"access_token": create_access_token({"sub": user.username}), "token_type": "bearer"}


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "SmartOrmar"}
