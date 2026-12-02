"""Schemas for the admin name lookup (turning stored IDs into readable names)."""

from __future__ import annotations

import uuid

from pydantic import Field

from app.schemas.base import BaseSchema


class NameLookupRequest(BaseSchema):
    ids: list[uuid.UUID] = Field(max_length=500)


class NameEntry(BaseSchema):
    kind: str = Field(description="user, vendor, package, category or booking")
    label: str
    phone: str | None = None
    email: str | None = None
