"""Admin screens show names, not ID fragments: the lookup behind them."""

from __future__ import annotations

import asyncio
import uuid
from types import SimpleNamespace as NS

from app.services.admin.lookup import lookup_names


class Result:
    def __init__(self, rows):
        self.rows = rows

    def scalars(self):
        return self

    def all(self):
        return self.rows


class Session:
    """Answers the queries in the order lookup_names runs them."""

    def __init__(self, *batches):
        self.batches = list(batches)

    async def execute(self, _query):
        return Result(self.batches.pop(0) if self.batches else [])


def user(name, phone="9876543210", email=None):
    return NS(id=uuid.uuid4(), display_name=name, phone=phone, email=email)


def run(session, ids):
    return asyncio.run(lookup_names(session, ids))


def test_users_and_vendors_resolve_to_names():
    customer = user("Asha Verma", email="asha@example.com")
    vendor_id = uuid.uuid4()
    found = run(Session([customer], [(vendor_id, "Shubh Decor")]), [customer.id, vendor_id])

    assert found[str(customer.id)].label == "Asha Verma"
    assert found[str(customer.id)].phone == "9876543210"
    assert found[str(vendor_id)].label == "Shubh Decor"
    assert found[str(vendor_id)].kind == "vendor"


def test_placeholder_phone_is_never_shown():
    nameless = user("TMP-ab12", phone="TMP-ab12", email="x@example.com")
    blank = user("TMP-cd34", phone="TMP-cd34")
    found = run(Session([nameless, blank]), [nameless.id, blank.id])

    assert (found[str(nameless.id)].label, found[str(nameless.id)].phone) == ("x@example.com", None)
    assert found[str(blank.id)].label == "Name not added"


def test_unknown_ids_are_left_out():
    assert run(Session(), [uuid.uuid4()]) == {}
    assert run(Session(), []) == {}
