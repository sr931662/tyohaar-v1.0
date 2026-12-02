"""
Resolve a mixed list of record IDs into display names for admin screens.

List endpoints return foreign keys only (payer_id, vendor_id, ...). UUIDs are
unique across tables, so the caller does not need to say what each one is.
Soft-deleted rows are deliberately included: old payments and tickets still
need to show who they belonged to.
"""

from __future__ import annotations

from uuid import UUID

from sqlalchemy import select

from app.models.bookings.booking import Booking
from app.models.packages.package import Package
from app.models.packages.package_category import PackageCategory
from app.models.users.user import User
from app.models.vendors.vendor import Vendor
from app.schemas.admin.lookup import NameEntry


def _real_phone(phone: str | None) -> str | None:
    """TMP-<hex> is a placeholder for accounts with no number yet."""
    phone = (phone or "").strip()
    return None if not phone or phone.startswith("TMP-") else phone


def _user_entry(user) -> NameEntry:
    phone = _real_phone(user.phone)
    # display_name falls back to the phone when there is no name.
    name = (user.display_name or "").strip()
    if name.startswith("TMP-") or name == phone:
        name = ""
    return NameEntry(
        kind="user",
        label=name or user.email or phone or "Name not added",
        phone=phone,
        email=user.email,
    )


async def lookup_names(session, ids: list[UUID]) -> dict[str, NameEntry]:
    wanted = set(ids)
    found: dict[str, NameEntry] = {}
    if not wanted:
        return found

    users = await session.execute(select(User).where(User.id.in_(wanted)))
    for user in users.scalars().all():
        found[str(user.id)] = _user_entry(user)

    for kind, model, column in (
        ("vendor", Vendor, Vendor.business_name),
        ("package", Package, Package.name),
        ("category", PackageCategory, PackageCategory.name),
        ("booking", Booking, Booking.booking_number),
    ):
        remaining = {i for i in wanted if str(i) not in found}
        if not remaining:
            break
        rows = await session.execute(select(model.id, column).where(model.id.in_(remaining)))
        for row_id, label in rows.all():
            found[str(row_id)] = NameEntry(kind=kind, label=label)
    return found
