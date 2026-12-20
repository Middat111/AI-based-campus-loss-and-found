from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

Category = Literal[
    "electronics", "documents", "wallet_bag", "keys", "clothing",
    "books", "accessories", "bottle_lunch", "other",
]


class LocationResponse(BaseModel):
    id: int
    name: str
    category: str
    latitude: float | None = None
    longitude: float | None = None

    model_config = {"from_attributes": True}



class ItemCreate(BaseModel):
    kind: Literal["lost", "found"]
    title: str = Field(min_length=3, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    category: Category = "other"
    color: str | None = Field(default=None, max_length=30)
    location_id: int | None = None
    location_text: str | None = Field(default=None, max_length=150)
    event_time: datetime | None = None
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("title")
    @classmethod
    def clean_title(cls, v: str) -> str:
        return v.strip()

    @field_validator("image_url")
    @classmethod
    def check_image_url(cls, v: str | None) -> str | None:
        # Only photos uploaded to our Cloudinary account are accepted
        if v is not None and not v.startswith("https://res.cloudinary.com/"):
            raise ValueError("Photo must be uploaded through the app")
        return v



class ReporterInfo(BaseModel):
    id: int
    full_name: str
    member_id: str

    model_config = {"from_attributes": True}


class ItemResponse(BaseModel):
    id: int
    kind: str
    title: str
    description: str | None = None
    category: str
    color: str | None = None
    location_id: int | None = None
    location_text: str | None = None
    location: LocationResponse | None = None
    event_time: datetime | None = None
    image_url: str | None = None
    status: str
    created_at: datetime | None = None
    reporter: ReporterInfo

    model_config = {"from_attributes": True}


class ItemStatusUpdate(BaseModel):
    status: Literal["open", "claimed", "returned", "closed"]