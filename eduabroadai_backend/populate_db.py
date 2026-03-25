import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.universities.models import University, Course

# Create sample universities
universities_data = [
    {
        'name': 'University of Oxford',
        'country': 'UK',
        'city': 'Oxford',
        'logo_url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Oxford_Card_logo.svg/1200px-Oxford_Card_logo.svg.png',
        'website_url': 'https://www.ox.ac.uk',
    },
    {
        'name': 'Harvard University',
        'country': 'USA',
        'city': 'Cambridge',
        'logo_url': 'https://upload.wikimedia.org/wikipedia/en/thumb/2/29/Harvard_shield_wreath.svg/1200px-Harvard_shield_wreath.svg.png',
        'website_url': 'https://www.harvard.edu',
    },
    {
        'name': 'University of Toronto',
        'country': 'Canada',
        'city': 'Toronto',
        'logo_url': 'https://upload.wikimedia.org/wikipedia/en/thumb/0/04/Utoronto_coa.svg/1200px-Utoronto_coa.svg.png',
        'website_url': 'https://www.utoronto.ca',
    },
    {
        'name': 'Imperial College London',
        'country': 'UK',
        'city': 'London',
        'logo_url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Imperial_College_London_new_logo.svg/1200px-Imperial_College_London_new_logo.svg.png',
        'website_url': 'https://www.imperial.ac.uk',
    },
    {
        'name': 'McGill University',
        'country': 'Canada',
        'city': 'Montreal',
        'logo_url': 'https://upload.wikimedia.org/wikipedia/en/thumb/2/29/McGill_University_CoA.svg/1200px-McGill_University_CoA.svg.png',
        'website_url': 'https://www.mcgill.ca',
    },
]

# Create courses data
courses_data = [
    {
        'name': 'MSc Computer Science',
        'program_type': 'Masters',
        'degree': 'Masters',
        'duration': '1 Year',
        'duration_years': 1.0,
        'tuition_usd': 45000,
        'ielts': 7.5,
        'toefl': 100,
        'university_idx': 0,
    },
    {
        'name': 'MBA',
        'program_type': 'Masters',
        'degree': 'Masters',
        'duration': '2 Years',
        'duration_years': 2.0,
        'tuition_usd': 75000,
        'ielts': 7.5,
        'toefl': 109,
        'university_idx': 1,
    },
    {
        'name': 'BSc Data Science',
        'program_type': 'Bachelors',
        'degree': 'Bachelors',
        'duration': '4 Years',
        'duration_years': 4.0,
        'tuition_usd': 35000,
        'ielts': 6.5,
        'university_idx': 2,
    },
    {
        'name': 'MEng Artificial Intelligence',
        'program_type': 'Masters',
        'degree': 'Masters',
        'duration': '1 Year',
        'duration_years': 1.0,
        'tuition_usd': 42000,
        'ielts': 7.0,
        'university_idx': 3,
    },
    {
        'name': 'BEng Mechanical Engineering',
        'program_type': 'Bachelors',
        'degree': 'Bachelors',
        'duration': '4 Years',
        'duration_years': 4.0,
        'tuition_usd': 28000,
        'ielts': 6.5,
        'university_idx': 4,
    },
]

# Clear existing data
University.objects.all().delete()
Course.objects.all().delete()

# Create universities
created_universities = []
for uni_data in universities_data:
    uni, created = University.objects.get_or_create(name=uni_data['name'], defaults=uni_data)
    created_universities.append(uni)
    if created:
        print(f"Created university: {uni.name}")

# Create courses
for course_data in courses_data:
    uni_idx = course_data.pop('university_idx')
    university = created_universities[uni_idx]
    course_data['university'] = university
    course, created = Course.objects.get_or_create(name=course_data['name'], university=university, defaults=course_data)
    if created:
        print(f"Created course: {course.name} at {university.name}")

print(f"\nTotal universities: {University.objects.count()}")
print(f"Total courses: {Course.objects.count()}")
