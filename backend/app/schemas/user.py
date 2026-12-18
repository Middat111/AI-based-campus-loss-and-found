from pydantic import BaseModel, Field, field_validator


class UserSignup(BaseModel):
    member_id: str = Field(min_length=3, max_length=30)
    full_name: str = Field(min_length=3, max_length=100)
    phone: str = Field(min_length=10, max_length=15)
    password: str = Field(min_length=6, max_length=72)

    @field_validator("member_id")
    @classmethod
    def clean_member_id(cls, v: str) -> str:
        # Roll number hamesha BADE harf mein
        return v.strip().upper()

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        return v.strip()


class UserResponse(BaseModel):
    id: int
    member_id: str
    full_name: str
    phone: str | None = None
    role: str
    status: str

    model_config = {"from_attributes": True}