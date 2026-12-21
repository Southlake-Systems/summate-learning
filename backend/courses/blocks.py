"""
Sections of a course page. Each can be used once; the website decides the order
and layout, so staff only choose what to say.
"""

from wagtail import blocks


class Lines(blocks.TextBlock):
    """One item per line, returned as a list."""

    def __init__(self, **kwargs):
        kwargs.setdefault("rows", 5)
        kwargs.setdefault("help_text", "One per line.")
        super().__init__(**kwargs)


class Glance(blocks.StructBlock):
    body = blocks.TextBlock(label="Text", rows=4)

    class Meta:
        icon = "info-circle"
        label = "The course at a glance"


class Outcomes(blocks.StructBlock):
    items = Lines(label="What learners leave with")

    class Meta:
        icon = "tick-inverse"
        label = "Outcomes"


class Phase(blocks.StructBlock):
    name = blocks.CharBlock(max_length=80)
    weeks = blocks.CharBlock(max_length=40, help_text="For example: Weeks 1–3")
    summary = blocks.CharBlock(max_length=160)
    points = Lines(rows=3)


class Phases(blocks.StructBlock):
    title = blocks.CharBlock(max_length=100)
    lede = blocks.TextBlock(label="Introduction", rows=2)
    items = blocks.ListBlock(Phase(), label="Phases")

    class Meta:
        icon = "list-ol"
        label = "Phases"


class SyllabusRow(blocks.StructBlock):
    week = blocks.CharBlock(max_length=20)
    topics = blocks.TextBlock(rows=2)
    second_track = blocks.TextBlock(rows=2, required=False, help_text="Only for courses with two tracks.")
    deliverable = blocks.TextBlock(rows=2, label="You'll deliver")


class Syllabus(blocks.StructBlock):
    topics_heading = blocks.CharBlock(default="Topics", max_length=40)
    second_heading = blocks.CharBlock(required=False, max_length=40, label="Second track heading")
    rows = blocks.ListBlock(SyllabusRow(), label="Weeks", collapsed=True)

    class Meta:
        icon = "table"
        label = "Week by week"


class TitledText(blocks.StructBlock):
    title = blocks.CharBlock(max_length=120)
    body = blocks.TextBlock(label="Text", rows=2)


class WeekPattern(blocks.StructBlock):
    mode = blocks.CharBlock(label="Batch type", max_length=40, help_text="For example: Offline batch")
    items = blocks.ListBlock(TitledText(), label="Parts of the week")


class TypicalWeek(blocks.StructBlock):
    patterns = blocks.ListBlock(WeekPattern(), label="Batch types")

    class Meta:
        icon = "calendar-alt"
        label = "A typical week"


class PathStep(blocks.StructBlock):
    weeks = blocks.CharBlock(max_length=40, label="Length or label")
    title = blocks.CharBlock(max_length=80)
    body = blocks.TextBlock(label="Text", rows=2)
    kind = blocks.ChoiceBlock(
        choices=[("solo", "Can be taken on its own"), ("part", "Only part of a larger course"), ("total", "The whole program")],
        default="part",
    )
    here = blocks.BooleanBlock(required=False, label="This is the course on this page")


class Pathway(blocks.StructBlock):
    title = blocks.CharBlock(max_length=100)
    lede = blocks.TextBlock(label="Introduction", rows=2)
    blocks_ = blocks.ListBlock(PathStep(), label="Steps")
    notes = Lines(required=False, rows=3)

    class Meta:
        icon = "link"
        label = "How it fits with other courses"


class Role(blocks.StructBlock):
    title = blocks.CharBlock(max_length=100)
    body = blocks.TextBlock(label="Text", rows=3)
    roles = Lines(label="Roles after the course")
    later = Lines(label="Roles with experience")
    note = blocks.TextBlock(rows=2, required=False)

    class Meta:
        icon = "user"
        label = "The job role"


class Freshers(blocks.StructBlock):
    title = blocks.CharBlock(max_length=100)
    intro = blocks.TextBlock(label="Introduction", rows=3)
    roles = blocks.TextBlock(label="Roles paragraph", rows=3)
    edge = blocks.TextBlock(label="What sets them apart", rows=3)
    path = Lines(label="Path", rows=3)

    class Meta:
        icon = "group"
        label = "Advice for freshers"


class Upsell(blocks.StructBlock):
    title = blocks.CharBlock(max_length=100)
    points = Lines()

    class Meta:
        icon = "pick"
        label = "Point to the flagship course"


class ComparisonRow(blocks.StructBlock):
    area = blocks.CharBlock(max_length=60)
    traditional = blocks.CharBlock(max_length=160, label="Most courses")
    batch = blocks.CharBlock(max_length=160, label="Summate")


class Comparison(blocks.StructBlock):
    rows = blocks.ListBlock(ComparisonRow())

    class Meta:
        icon = "resubmit"
        label = "Compared with other courses"


class Tools(blocks.StructBlock):
    items = Lines(label="Tools", rows=8)

    class Meta:
        icon = "cogs"
        label = "Tools"


class Steps(blocks.StructBlock):
    items = blocks.ListBlock(TitledText(), label="Steps")

    class Meta:
        icon = "list-ol"
        label = "How it works"


class Faq(blocks.StructBlock):
    q = blocks.CharBlock(label="Question", max_length=200)
    a = blocks.TextBlock(label="Answer", rows=3)


class Faqs(blocks.StructBlock):
    items = blocks.ListBlock(Faq(), label="Questions", collapsed=True)

    class Meta:
        icon = "help"
        label = "Questions and answers"


class CoursePageBlock(blocks.StreamBlock):
    glance = Glance()
    outcomes = Outcomes()
    role = Role()
    upsell = Upsell()
    freshers = Freshers()
    pathway = Pathway()
    phases = Phases()
    syllabus = Syllabus()
    week = TypicalWeek()
    comparison = Comparison()
    tools = Tools()
    steps = Steps()
    faqs = Faqs()

    class Meta:
        block_counts = {
            name: {"max_num": 1}
            for name in (
                "glance", "outcomes", "role", "upsell", "freshers", "pathway", "phases",
                "syllabus", "week", "comparison", "tools", "steps", "faqs",
            )
        }


def _lines(text):
    return [line.strip() for line in str(text or "").splitlines() if line.strip()]


def page_detail(stream):
    """The sections as the website reads them. A missing section is left out."""
    out = {}
    for block in stream:
        v = block.value
        kind = block.block_type
        if kind == "glance":
            out["glance"] = v["body"]
        elif kind in ("outcomes", "tools"):
            out[kind] = _lines(v["items"])
        elif kind == "role":
            out[kind] = {**{k: v[k] for k in ("title", "body", "note")}, "roles": _lines(v["roles"]), "later": _lines(v["later"])}
        elif kind == "upsell":
            out[kind] = {"title": v["title"], "points": _lines(v["points"])}
        elif kind == "freshers":
            out[kind] = {**{k: v[k] for k in ("title", "intro", "roles", "edge")}, "path": _lines(v["path"])}
        elif kind == "pathway":
            out["flow"] = {
                "title": v["title"], "lede": v["lede"], "notes": _lines(v["notes"]),
                "blocks": [
                    {"weeks": b["weeks"], "title": b["title"], "body": b["body"],
                     "solo": b["kind"] == "solo", "total": b["kind"] == "total", "here": b["here"]}
                    for b in v["blocks_"]
                ],
            }
        elif kind == "phases":
            out[kind] = {
                "title": v["title"], "lede": v["lede"],
                "items": [{**{k: p[k] for k in ("name", "weeks", "summary")}, "points": _lines(p["points"])} for p in v["items"]],
            }
        elif kind == "syllabus":
            two = bool(v["second_heading"])
            out[kind] = {
                "headers": ["Week", v["topics_heading"], *([v["second_heading"]] if two else []), "You'll deliver"],
                "rows": [
                    [r["week"], r["topics"], *([r["second_track"]] if two else []), r["deliverable"]] for r in v["rows"]
                ],
            }
        elif kind == "week":
            out[kind] = [
                {"mode": p["mode"], "items": [{"title": i["title"], "body": i["body"]} for i in p["items"]]}
                for p in v["patterns"]
            ]
        elif kind == "comparison":
            out[kind] = [{k: r[k] for k in ("area", "traditional", "batch")} for r in v["rows"]]
        elif kind == "steps":
            out[kind] = [{"title": s["title"], "body": s["body"]} for s in v["items"]]
        elif kind == "faqs":
            out[kind] = [{"q": f["q"], "a": f["a"]} for f in v["items"]]
    return out


def stream_from_detail(detail):
    """The reverse, for importing content that used to live in the website's code."""
    join = "\n".join
    out = [("glance", {"body": detail["glance"]}), ("outcomes", {"items": join(detail["outcomes"])})]
    if role := detail.get("role"):
        out.append(("role", {**role, "roles": join(role["roles"]), "later": join(role["later"])}))
    if upsell := detail.get("upsell"):
        out.append(("upsell", {**upsell, "points": join(upsell["points"])}))
    if freshers := detail.get("freshers"):
        out.append(("freshers", {**freshers, "path": join(freshers["path"])}))
    if flow := detail.get("flow"):
        out.append(("pathway", {
            "title": flow["title"], "lede": flow["lede"], "notes": join(flow["notes"]),
            "blocks_": [
                {"weeks": b["weeks"], "title": b["title"], "body": b["body"], "here": b.get("here", False),
                 "kind": "total" if b.get("total") else "solo" if b.get("solo") else "part"}
                for b in flow["blocks"]
            ],
        }))
    phases = detail["phases"]
    out.append(("phases", {**phases, "items": [{**p, "points": join(p["points"])} for p in phases["items"]]}))
    headers, rows = detail["syllabus"]["headers"], detail["syllabus"]["rows"]
    two = len(headers) == 4
    out.append(("syllabus", {
        "topics_heading": headers[1], "second_heading": headers[2] if two else "",
        "rows": [{"week": r[0], "topics": r[1], "second_track": r[2] if two else "", "deliverable": r[-1]} for r in rows],
    }))
    out.append(("week", {"patterns": detail["week"]}))
    out.append(("comparison", {"rows": detail["comparison"]}))
    out.append(("tools", {"items": join(detail["tools"])}))
    out.append(("steps", {"items": detail["steps"]}))
    out.append(("faqs", {"items": detail["faqs"]}))
    return out
