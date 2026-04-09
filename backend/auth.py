import hashlib
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import get_db

SECRET_KEY = "smartormar-secret-key-2024-local-only"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")


def hash_password(username: str, password: str) -> str:
    return hashlib.sha256(f"{username}:{password}:smartormar".encode()).hexdigest()


def authenticate_user(db: Session, username: str, password: str):
    from models import User
    user = db.query(User).filter(User.username == username).first()
    if not user:
        return None
    if user.password_hash != hash_password(username, password):
        return None
    return user


def create_user(db: Session, username: str, password: str):
    from models import User
    if db.query(User).filter(User.username == username).first():
        return None, "Korisničko ime već postoji"
    user = User(username=username, password_hash=hash_password(username, password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user, None


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Nevažeći token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if not username:
            raise exc
    except JWTError:
        raise exc
    from models import User
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise exc
    return user
