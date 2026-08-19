from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class CreateContactRequest(BaseModel):
    user_id: Optional[int] = 1
    name: str
    relationship_type: str  # Mother, Father, Brother, Sister, Partner, Friend, Colleague
    phone: str
    email: Optional[str] = None
    priority: int = Field(1, ge=1, le=3)


class UpdateContactRequest(BaseModel):
    name: Optional[str] = None
    relationship_type: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    priority: Optional[int] = Field(None, ge=1, le=3)
    is_active: Optional[bool] = None


class TrustedContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    relationship_type: str
    phone: str
    email: Optional[str]
    priority: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
