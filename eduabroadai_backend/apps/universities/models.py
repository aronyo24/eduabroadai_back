from django.db import models


class University(models.Model):
    name = models.CharField(max_length=255, unique=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    logo_url = models.URLField(max_length=500, blank=True, null=True)
    website_url = models.URLField(max_length=500, blank=True, null=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Universities"


class Course(models.Model):
    program_type = models.CharField(max_length=100, db_index=True)
    course_id = models.CharField(max_length=100, unique=True, null=True, blank=True, db_index=True)
    name = models.CharField(max_length=255, db_column="course_name")
    university = models.ForeignKey(University, related_name='courses', on_delete=models.CASCADE)
    degree = models.CharField(max_length=255)
    country = models.CharField(max_length=100, db_index=True, blank=True, null=True)
    city = models.CharField(max_length=100, db_index=True, blank=True, null=True)
    tuition_usd = models.FloatField(null=True, blank=True)
    ielts = models.FloatField(null=True, blank=True)
    toefl = models.FloatField(null=True, blank=True)
    duolingo = models.FloatField(null=True, blank=True)
    logo_url = models.URLField(max_length=500, blank=True, null=True)
    website_url = models.URLField(max_length=500, blank=True, null=True)
    duration_months = models.FloatField(null=True, blank=True, db_index=True)
    duration_years = models.FloatField(null=True, blank=True, db_index=True)

    def __str__(self):
        return f"{self.name} - {self.university.name}"
