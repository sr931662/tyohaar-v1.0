"""Tomorrow is the earliest bookable day, judged by the Indian calendar."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest

from app.services.bookings.exceptions import BookingCutoffError
from app.services.bookings.validators import IST, validate_booking_cutoff


def today():
    return datetime.now(tz=IST).date()


@pytest.mark.parametrize("days", [1, 2, 14, 15, 365])
def test_tomorrow_and_later_are_accepted(days):
    validate_booking_cutoff(today() + timedelta(days=days))


@pytest.mark.parametrize("days", [0, -1])
def test_today_and_the_past_are_refused(days):
    with pytest.raises(BookingCutoffError):
        validate_booking_cutoff(today() + timedelta(days=days))
