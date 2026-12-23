"""A list of short text items, edited as one item per line."""

from django import forms
from django.core.exceptions import ValidationError
from django.db import models


def clean_lines(text):
    lines = (line.strip().lstrip("•-*").strip() for line in str(text or "").splitlines())
    return [line for line in lines if line]


class LinesFormField(forms.CharField):
    widget = forms.Textarea

    def __init__(self, *args, min_items=0, max_items=None, **kwargs):
        self.min_items = min_items
        self.max_items = max_items
        # JSONField passes these; they mean nothing for plain lines.
        kwargs.pop("encoder", None)
        kwargs.pop("decoder", None)
        kwargs.setdefault("widget", forms.Textarea(attrs={"rows": 5}))
        super().__init__(*args, **kwargs)

    def prepare_value(self, value):
        return "\n".join(value) if isinstance(value, (list, tuple)) else value

    def to_python(self, value):
        return clean_lines(value)

    def validate(self, value):
        if self.required and not value:
            raise ValidationError(self.error_messages["required"], code="required")
        if value and len(value) < self.min_items:
            raise ValidationError(f"Add at least {self.min_items} lines. You have {len(value)}.")
        if self.max_items and len(value) > self.max_items:
            raise ValidationError(f"Use at most {self.max_items} lines. You have {len(value)}.")

    def run_validators(self, value):
        return

    def has_changed(self, initial, data):
        return clean_lines("\n".join(initial or [])) != clean_lines(data)


class LinesField(models.JSONField):
    """Stored as a JSON list of strings, so order is kept and the API needs no parsing."""

    def __init__(self, *args, min_items=0, max_items=None, **kwargs):
        self.min_items = min_items
        self.max_items = max_items
        kwargs.setdefault("default", list)
        super().__init__(*args, **kwargs)

    def deconstruct(self):
        name, path, args, kwargs = super().deconstruct()
        if self.min_items:
            kwargs["min_items"] = self.min_items
        if self.max_items:
            kwargs["max_items"] = self.max_items
        return name, path, args, kwargs

    def formfield(self, **kwargs):
        kwargs.pop("encoder", None)
        kwargs.pop("decoder", None)
        return models.Field.formfield(
            self,
            **{"form_class": LinesFormField, "min_items": self.min_items, "max_items": self.max_items, **kwargs},
        )
