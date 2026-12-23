# Admin design system

The CMS uses Wagtail's screens with Summate's look. Everything is in `backend/core/static/summate/admin.css` and `backend/core/templates/`.

## Rules

1. **Colour means state.** Mint is live. Amber needs attention. Grey is off. Red is destructive or invalid. Teal is only for actions and links.
2. **State is always written too**, never shown by colour alone.
3. **The calendar is the one bold thing.** Everything around it stays quiet: no decorative cards, gradients or shadows.
4. **Staff words, not system words.** "Last day to apply", not `applications_close_on`. Sentence case. A button keeps its name all the way through: Publish, then "published".
5. **Help text says where a field shows** and what happens if it is empty.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| Teal | `#1C5E6E` | Actions, links, focus |
| Ink | `#0F2A31` | Text, darkest neutral |
| Mint `--s-live` | `#9FDEAF` | Live, taking applications |
| Amber `--s-attention` | `#F2A93B` | Full, opening soon, needs attention |

Headings use Bricolage Grotesque and everything else uses Figtree, as on the website. Both are served from our own server.

Wagtail's `--w-*` variables are set first, so its own screens and dark mode follow. Our parts use `--s-*` variables and the `.s-` class prefix. Change a colour in the variable, not in a rule.

## Parts

| Part | Where | Use it for |
| --- | --- | --- |
| Status tag | `summate/status_tag.html` | Any batch status. Takes a `Status` from `courses/status.py` |
| State column | `core/admin_ui.py` | Published, draft or changed, in a list |
| Day column | `core/admin_ui.py` | Dates in a list |
| Batch calendar | `summate/calendar.html` | Overview only |
| Attention list | `summate/attention.html` | Things only a person can fix. Each row links to the fix |

## Adding a screen

Register the model as a snippet, group its fields under plain headings, and use the parts above. Then check it at phone width, in dark mode, and with only a keyboard.
