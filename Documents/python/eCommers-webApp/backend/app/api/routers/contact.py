from fastapi import APIRouter, Depends, HTTPException, Request, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.models.contact_query import ContactQuery
from app.schemas.contact import ContactQueryCreate, ContactQueryResponse

router = APIRouter(tags=['Contact'])

limiter = Limiter(key_func=get_remote_address)


@router.post('/contact', response_model=ContactQueryResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit('10/minute')
def submit_contact_query(
    request: Request,
    query_in: ContactQueryCreate,
    db: Session = Depends(get_db),
):
    contact_query = ContactQuery(**query_in.model_dump())
    db.add(contact_query)
    db.commit()
    db.refresh(contact_query)
    return {
        'detail': 'Your message has been received. Our support team will contact you shortly.',
        'query_id': contact_query.id,
    }
