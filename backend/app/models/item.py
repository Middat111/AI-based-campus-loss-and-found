from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    kind = Column(String, nullable=False)  # "lost" or "found"
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False, default="other")
    color = Column(String, nullable=True)
    location_id = Column(Integer, ForeignKey("campus_locations.id"), nullable=True)
    location_text = Column(String, nullable=True)
    event_time = Column(DateTime(timezone=True), nullable=True)
    image_url = Column(String, nullable=True)
    status = Column(String, nullable=False, default="open")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    reporter = relationship("User")
    location = relationship("CampusLocation")