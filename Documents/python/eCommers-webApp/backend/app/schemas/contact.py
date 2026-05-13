from datetime import datetime
from enum import Enum as PyEnum
from pydantic import BaseModel, EmailStr, Field, validator


class ContactQueryStatus(str, PyEnum):
    NEW = 'NEW'
    READ = 'READ'
    RESOLVED = 'RESOLVED'


class ContactQueryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(..., pattern=r'^\d{10}$')
    message: str = Field(..., min_length=10, max_length=2000)

    @validator('name')
    def name_not_blank(cls, v: str) -> str:
        value = v.strip()
        if not value:
            raise ValueError('Name is required')
        return value

    @validator('phone')
    def phone_digits(cls, v: str) -> str:
        if not v.isdigit() or len(v) != 10:
            raise ValueError('Phone number must be exactly 10 digits')
        return v


class ContactQueryRead(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    message: str
    status: ContactQueryStatus
    created_at: datetime

    model_config = {
        'from_attributes': True,
    }


class ContactQueryResponse(BaseModel):
    detail: str
    query_id: int


class ContactQueryStatusUpdate(BaseModel):
    status: ContactQueryStatus

    model_config = {
        'use_enum_values': True,
    }
