"""
Live details: staff write {start_date} in any text and the API fills it in, so a
date typed once is right everywhere.
"""

import re

from django.core.exceptions import ValidationError
from django.db import models

TOKENS = {
    "batch": "Name of the next batch",
    "start_date": "Its start date, like 10 January 2027",
    "start_date_short": "Its start date, like 10 Jan 2027",
    "last_day": "Its last day to apply",
    "seats": "Its number of seats",
    "phone": "The phone number in Site settings",
}
PATTERN = re.compile(r"\{([a-z_]+)\}")

HELP = "You can use " + ", ".join("{%s}" % name for name in TOKENS) + "."

#: Used when no batch is planned, so a sentence never shows an empty gap.
FALLBACK = {
    "batch": "our next batch",
    "start_date": "a date to be announced",
    "start_date_short": "soon",
    "last_day": "a date to be announced",
    "seats": "limited",
    "phone": "",
}


def long_date(value):
    return f"{value.day} {value:%B %Y}"


def short_date(value):
    return f"{value.day} {value:%b %Y}"


def details(batch, phone=""):
    if batch is None:
        return {**FALLBACK, "phone": phone}
    from courses.status import closing_date

    return {
        "batch": batch.name,
        "start_date": long_date(batch.start_date),
        "start_date_short": short_date(batch.start_date),
        "last_day": long_date(closing_date(batch)),
        "seats": str(batch.seats_total),
        "phone": phone,
    }


def _in_place(match, text, values):
    """Capitalised where a sentence starts. The website's fill() does the same."""
    found = values.get(match[1])
    if found is None:
        return match[0]
    before = text[: match.start()]
    return found[:1].upper() + found[1:] if not before or before.endswith((". ", "! ", "? ")) else found


def fill(value, values):
    """Replace tokens in a string, or in every string inside a list or dict."""
    if isinstance(value, str):
        return PATTERN.sub(lambda m: _in_place(m, value, values), value)
    if isinstance(value, dict):
        return {key: fill(item, values) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [fill(item, values) for item in value]
    return value


def unknown_tokens(value):
    if isinstance(value, str):
        return {name for name in PATTERN.findall(value) if name not in TOKENS}
    if isinstance(value, dict):
        value = value.values()
    if isinstance(value, (list, tuple)) or hasattr(value, "__iter__"):
        return set().union(*(unknown_tokens(item) for item in value))
    return set()


def validate_live_text(value):
    unknown = unknown_tokens(value)
    if unknown:
        names = ", ".join("{%s}" % name for name in sorted(unknown))
        raise ValidationError(f"{names} isn't a live detail. {HELP}")


def check_live_text(instance):
    """Every text field reaches the website through fill(), so a mistyped token is an error in any of them."""
    errors = {}
    for field in instance._meta.concrete_fields:
        if type(field) in (models.CharField, models.TextField):
            try:
                validate_live_text(getattr(instance, field.attname) or "")
            except ValidationError as error:
                errors[field.name] = error.messages
    if errors:
        raise ValidationError(errors)
