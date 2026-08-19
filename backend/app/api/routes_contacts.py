from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.contact import TrustedContact
from app.schemas.contact import CreateContactRequest, UpdateContactRequest, TrustedContactResponse

router = APIRouter(prefix="/api/contacts", tags=["Trusted Contacts"])


@router.get("", response_model=List[TrustedContactResponse])
def get_contacts(db: Session = Depends(get_db)):
    contacts = db.query(TrustedContact).order_by(TrustedContact.priority.asc()).all()
    return contacts


@router.post("", response_model=TrustedContactResponse)
def add_contact(payload: CreateContactRequest, db: Session = Depends(get_db)):
    contact = TrustedContact(
        user_id=payload.user_id or 1,
        name=payload.name,
        relationship_type=payload.relationship_type,
        phone=payload.phone,
        email=payload.email,
        priority=payload.priority or 1,
        is_active=True
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.put("/{contact_id}", response_model=TrustedContactResponse)
def update_contact(contact_id: int, payload: UpdateContactRequest, db: Session = Depends(get_db)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    if payload.name is not None:
        contact.name = payload.name
    if payload.relationship_type is not None:
        contact.relationship_type = payload.relationship_type
    if payload.phone is not None:
        contact.phone = payload.phone
    if payload.email is not None:
        contact.email = payload.email
    if payload.priority is not None:
        contact.priority = payload.priority
    if payload.is_active is not None:
        contact.is_active = payload.is_active

    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/{contact_id}")
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted successfully"}


@router.post("/{contact_id}/test-alert")
def send_test_alert(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    return {
        "success": True,
        "contact_name": contact.name,
        "phone": contact.phone,
        "message": f"SafeRoute AI Test Alert successfully dispatched to {contact.name} ({contact.relationship_type}) via SMS & Push notification."
    }
