"""Shared building blocks for request and response schemas."""

from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.domain.phones import canonical_phone

# Ukrainian numbers are stored as +380… (app/domain/phones.py), so one number is one value
Phone = Annotated[str, AfterValidator(canonical_phone)]
Name = Annotated[str, Field(min_length=2, max_length=150, examples=["Шевченко Тарас"])]
Password = Annotated[str, Field(min_length=6, max_length=128)]


class Schema(BaseModel):
    """Base for all schemas: strips whitespace and reads attributes from ORM objects."""

    model_config = ConfigDict(from_attributes=True, str_strip_whitespace=True)


class Page[ItemT](BaseModel):
    items: list[ItemT]
    total: int
    offset: int
    limit: int


class PageParams(BaseModel):
    offset: int = Field(0, ge=0)
    limit: int = Field(20, ge=1, le=100)
