"""
database.py — настройка SQLite через SQLAlchemy.
База данных хранится в файле backend/db.sqlite3
"""

from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

DATABASE_URL = "sqlite:///./db.sqlite3"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─── Модели ───────────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    email         = Column(String, unique=True, index=True, nullable=False)
    username      = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at    = Column(DateTime, default=datetime.utcnow)

    scans = relationship("Scan", back_populates="user")


class Scan(Base):
    __tablename__ = "scans"

    id             = Column(Integer, primary_key=True, index=True)
    user_id        = Column(Integer, ForeignKey("users.id"), nullable=False)
    label          = Column(String, nullable=False)        # NORMAL | PNEUMONIA
    confidence     = Column(Float, nullable=False)
    pneumonia_prob = Column(Float, nullable=False)
    original_b64   = Column(Text, nullable=False)
    heatmap_b64    = Column(Text, nullable=False)
    overlay_b64    = Column(Text, nullable=False)
    created_at     = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="scans")


def create_tables():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()