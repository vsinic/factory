"""Connexion à PostgreSQL et table des sauvegardes. Une seule sauvegarde : un seul joueur."""

import os
from datetime import datetime

from sqlalchemy import DateTime, Engine, Integer, create_engine, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Sauvegarde(Base):
    __tablename__ = "sauvegardes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    revision: Mapped[int] = mapped_column(Integer)
    contenu: Mapped[dict] = mapped_column(JSONB)
    modifie_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


def creer_moteur() -> Engine:
    return create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
