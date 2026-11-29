from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Index, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "Users"

    Id = Column("Id", Integer, primary_key=True, autoincrement=True)
    Name = Column("Name", String(100), nullable=False)
    Email = Column("Email", String(255), nullable=False)
    PasswordHash = Column("PasswordHash", String(255), nullable=False)
    CreatedAt = Column(
        "CreatedAt",
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
    )

    orders = relationship("Order", back_populates="user")

    __table_args__ = (Index("ix_users_email", "Email", unique=True),)
