from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.campus_location import CampusLocation
from app.models.item import Item
from app.models.user import User
from app.schemas.item import (
    ItemCreate,
    ItemResponse,
    ItemStatusUpdate,
    LocationResponse,
)

router = APIRouter(tags=["Items"])


def base_query(db: Session):
    # joinedload loads the reporter and location together with the item
    return db.query(Item).options(
        joinedload(Item.reporter), joinedload(Item.location)
    )


@router.get("/locations", response_model=list[LocationResponse])
def list_locations(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return (
        db.query(CampusLocation)
        .filter(CampusLocation.is_active.is_(True))
        .order_by(CampusLocation.name)
        .all()
    )


@router.post("/items", response_model=ItemResponse, status_code=201)
def create_item(
    data: ItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.location_id is not None:
        loc = (
            db.query(CampusLocation)
            .filter(CampusLocation.id == data.location_id)
            .first()
        )
        if loc is None:
            raise HTTPException(status_code=400, detail="This location does not exist")

    if data.event_time is not None:
        when = data.event_time
        if when.tzinfo is None:
            when = when.replace(tzinfo=timezone.utc)
        if when > datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400, detail="The time cannot be in the future"
            )

    item = Item(
        reporter_id=current_user.id,
        kind=data.kind,
        title=data.title,
        description=data.description,
        category=data.category,
        color=data.color,
        location_id=data.location_id,
        location_text=data.location_text,
        event_time=data.event_time,
        image_url=data.image_url,
        status="open",
    )
    db.add(item)
    db.commit()
    return base_query(db).filter(Item.id == item.id).first()


@router.get("/items", response_model=list[ItemResponse])
def list_items(
    kind: str | None = Query(default=None, pattern="^(lost|found)$"),
    category: str | None = None,
    status: str | None = Query(default=None, pattern="^(open|claimed|returned|closed)$"),
    q: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = base_query(db)
    if kind:
        query = query.filter(Item.kind == kind)
    if category:
        query = query.filter(Item.category == category)
    # if no status is given, show only open items
    query = query.filter(Item.status == (status or "open"))
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            or_(Item.title.ilike(like), Item.description.ilike(like))
        )
    return (
        query.order_by(Item.created_at.desc(), Item.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


# "/items/mine" must come BEFORE "/items/{item_id}"
@router.get("/items/mine", response_model=list[ItemResponse])
def my_items(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return (
        base_query(db)
        .filter(Item.reporter_id == current_user.id)
        .order_by(Item.created_at.desc(), Item.id.desc())
        .all()
    )


@router.get("/items/{item_id}", response_model=ItemResponse)
def get_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = base_query(db).filter(Item.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.patch("/items/{item_id}/status", response_model=ItemResponse)
def update_item_status(
    item_id: int,
    data: ItemStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.query(Item).filter(Item.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    is_admin = current_user.role in ("security_admin", "super_admin")
    if item.reporter_id != current_user.id and not is_admin:
        raise HTTPException(
            status_code=403, detail="Only the reporter or an admin can change the status"
        )
    item.status = data.status
    db.commit()
    return base_query(db).filter(Item.id == item_id).first()