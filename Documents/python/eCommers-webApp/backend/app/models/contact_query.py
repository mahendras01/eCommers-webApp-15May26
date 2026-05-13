from datetime import datetime
from enum import Enum as PyEnum
from sqlalchemy import Column, DateTime, Integer, String, Enum

from app.db.base import Base


class ContactQueryStatus(PyEnum):
    NEW = 'NEW'
    READ = 'READ'
    RESOLVED = 'RESOLVED'


class ContactQuery(Base):
    __tablename__ = 'contact_queries'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(length=120), nullable=False)
    email = Column(String(length=255), nullable=False, index=True)
    phone = Column(String(length=20), nullable=False, index=True)
    message = Column(String(length=2000), nullable=False)
    status = Column(
        Enum(ContactQueryStatus, native_enum=False, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=ContactQueryStatus.NEW.value,
    )
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
