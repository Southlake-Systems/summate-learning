from core.live_text import long_date


def job_payload(job):
    salary = None
    if job.salary_min and job.salary_max:
        salary = {"min": job.salary_min, "max": job.salary_max, "label": f"₹{job.salary_min:,} to ₹{job.salary_max:,} a year"}
    return {
        "slug": job.slug,
        "title": job.title,
        "area": job.department.name if job.department_id else "",
        "summary": job.summary,
        "location": job.location,
        "workplace": job.workplace,
        "remote": job.workplace == "remote",
        "office": {"city": job.office.city, "state": job.office.state} if job.office_id else None,
        "employment": job.get_employment_type_display() + (", work from office" if job.workplace == "onsite" else ""),
        "employmentType": job.employment_type,
        "joining": job.get_joining_display(),
        "postedOn": job.posted_on.isoformat(),
        "closesOn": job.closes_on.isoformat(),
        "closesLabel": long_date(job.closes_on),
        "salary": salary,
        "subject": f"Application – {job.title}",
        "responsibilities": job.responsibilities,
        "lookingFor": job.looking_for,
        "niceToHave": job.nice_to_have,
        "competencies": job.competencies,
    }
