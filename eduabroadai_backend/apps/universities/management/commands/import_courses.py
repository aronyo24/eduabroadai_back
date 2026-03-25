import csv
import os
from typing import Dict, List, Optional

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.universities.models import Course, University


def to_float(value: Optional[str]) -> Optional[float]:
    if value is None:
        return None
    value = value.strip()
    if value == "":
        return None
    try:
        return float(value)
    except ValueError:
        return None


class Command(BaseCommand):
    help = "Import courses from a CSV file in batches (avoids Django admin timeouts for large files)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--csv",
            dest="csv_path",
            required=True,
            help="Absolute path to the CSV file (expects headers).",
        )
        parser.add_argument(
            "--batch-size",
            dest="batch_size",
            type=int,
            default=2000,
            help="Number of rows to bulk-insert per batch (default: 2000).",
        )

    def handle(self, *args, **options):
        csv_path = options["csv_path"]
        batch_size = options["batch_size"]

        if not os.path.exists(csv_path):
            raise CommandError(f"CSV file not found: {csv_path}")

        # Preload existing universities to cut queries.
        university_cache: Dict[str, University] = {u.name: u for u in University.objects.all()}
        pending_universities: List[University] = []
        pending_courses: List[Course] = []

        total_rows = 0
        created_courses = 0

        def flush_universities():
            nonlocal pending_universities
            if not pending_universities:
                return
            University.objects.bulk_create(pending_universities, ignore_conflicts=True)
            names = [u.name for u in pending_universities]
            for uni in University.objects.filter(name__in=names):
                university_cache[uni.name] = uni
            pending_universities = []

        def flush_courses():
            nonlocal pending_courses, created_courses
            if not pending_courses:
                return
            with transaction.atomic():
                Course.objects.bulk_create(pending_courses, ignore_conflicts=True)
            created_courses += len(pending_courses)
            pending_courses = []

        with open(csv_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            required_headers = {
                "program_type",
                "course_id",
                "course_name",
                "university",
                "degree",
                "country",
                "city",
                "tuition_usd",
                "ielts",
                "toefl",
                "duolingo",
                "logo_url",
                "website_url",
                "duration_months",
                "duration_years",
            }
            missing = required_headers - set(reader.fieldnames or [])
            if missing:
                raise CommandError(f"Missing expected columns: {', '.join(sorted(missing))}")

            for row in reader:
                total_rows += 1

                uni_name = (row.get("university") or "").strip()
                if not uni_name:
                    continue

                if uni_name not in university_cache:
                    pending_universities.append(
                        University(
                            name=uni_name,
                            country=(row.get("country") or "").strip(),
                            city=(row.get("city") or "").strip(),
                            logo_url=(row.get("logo_url") or "").strip() or None,
                            website_url=(row.get("website_url") or "").strip() or None,
                        )
                    )
                    if len(pending_universities) >= 500:  # small batch keeps ids resolvable quickly
                        flush_universities()

                # Ensure university exists in cache
                if uni_name not in university_cache and pending_universities:
                    flush_universities()
                university = university_cache.get(uni_name)
                if not university:
                    continue

                pending_courses.append(
                    Course(
                        course_id=(row.get("course_id") or "").strip() or None,
                        name=(row.get("course_name") or "").strip(),
                        program_type=(row.get("program_type") or "").strip(),
                        degree=(row.get("degree") or "").strip(),
                        country=(row.get("country") or "").strip() or None,
                        city=(row.get("city") or "").strip() or None,
                        duration_months=to_float(row.get("duration_months")),
                        duration_years=to_float(row.get("duration_years")),
                        tuition_usd=to_float(row.get("tuition_usd")),
                        ielts=to_float(row.get("ielts")),
                        toefl=to_float(row.get("toefl")),
                        duolingo=to_float(row.get("duolingo")),
                        logo_url=(row.get("logo_url") or "").strip() or None,
                        website_url=(row.get("website_url") or "").strip() or None,
                        university=university,
                    )
                )

                if len(pending_courses) >= batch_size:
                    flush_courses()

        flush_universities()
        flush_courses()

        self.stdout.write(self.style.SUCCESS(
            f"Processed {total_rows} rows; attempted to create {created_courses} courses."
        ))
