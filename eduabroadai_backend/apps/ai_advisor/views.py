import io
import json
import logging
from typing import Any, Dict

import google.generativeai as genai
from google.api_core import exceptions as google_exceptions
from django.conf import settings
from django.db import models
from PyPDF2 import PdfReader
from docx import Document
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.universities.models import Course

logger = logging.getLogger(__name__)


class ResumeAnalysisView(APIView):
	parser_classes = (MultiPartParser, FormParser)

	def post(self, request, *args, **kwargs):
		if not settings.GEMINI_API_KEY:
			logger.error("Gemini API key is not configured.")
			return Response({"error": "Gemini API key is not configured."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

		upload = request.FILES.get("file")
		if not upload:
			return Response({"error": "No file provided."}, status=status.HTTP_400_BAD_REQUEST)

		file_ext = (upload.name or "").lower()
		content_type = upload.content_type or "application/octet-stream"
		if not (content_type in {"application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"} or file_ext.endswith(".pdf") or file_ext.endswith(".docx")):
			return Response({"error": "Unsupported file type. Please upload PDF or DOCX."}, status=status.HTTP_400_BAD_REQUEST)

		# Extract text from the file
		try:
			file_bytes = upload.read()
			resume_text = self._extract_text(file_bytes, file_ext, content_type)
			
			if not resume_text or len(resume_text.strip()) < 50:
				return Response({"error": "Could not extract sufficient text from the resume. Please ensure the file is not empty or corrupted."}, status=status.HTTP_400_BAD_REQUEST)
				
		except Exception as exc:
			logger.error(f"Unable to extract text from file: {exc}", exc_info=True)
			return Response({"error": "Unable to read or parse the uploaded file."}, status=status.HTTP_400_BAD_REQUEST)

		try:
			genai.configure(api_key=settings.GEMINI_API_KEY)
			model = genai.GenerativeModel("models/gemini-2.5-flash")

			prompt = f"""You are a precise resume analyst. Analyze the following resume text and extract the candidate's profile information.

Return ONLY valid JSON with these exact keys (use null if information is not found):
- full_name: The candidate's full name (string)
- previous_institute: The most recent university or college attended (string)
- field_of_study: The major, degree, or field of study (string)
- gpa: The GPA or grade in format "X.XX / 4.0" or "X%" (string)
- summary: A concise 2-sentence summary of the candidate (string)
- key_skills: An array of strings listing the key skills (array)

Resume Text:
{resume_text}

Return ONLY the JSON object, no other text or markdown."""

			result = model.generate_content(prompt)

			payload = self._parse_response_text(getattr(result, "text", ""))
			return Response(payload, status=status.HTTP_200_OK)

		except google_exceptions.ResourceExhausted as exc:
			logger.warning(f"Gemini API quota exceeded: {exc}")
			return Response(
				{"error": "API quota exceeded. The Gemini API free tier limit has been reached. Please upgrade your plan or try again tomorrow when the quota resets."}, 
				status=status.HTTP_429_TOO_MANY_REQUESTS
			)
		except google_exceptions.ResourceExhausted as exc:
			logger.warning(f"Gemini API quota exceeded: {exc}")
			return Response(
				{"error": "API quota exceeded. The Gemini API free tier limit has been reached for today. Please upgrade your plan or try again tomorrow when the quota resets."}, 
				status=status.HTTP_429_TOO_MANY_REQUESTS
			)
		except Exception as exc:
			logger.error(f"Gemini API request failed: {exc}", exc_info=True)
			return Response(
				{"error": f"Resume analysis failed: {str(exc)}"}, 
				status=status.HTTP_500_INTERNAL_SERVER_ERROR
			)

	def _extract_text(self, file_bytes: bytes, file_ext: str, content_type: str) -> str:
		"""Extract text from PDF or DOCX file."""
		try:
			if file_ext.endswith(".pdf") or content_type == "application/pdf":
				# Extract from PDF
				pdf_file = io.BytesIO(file_bytes)
				pdf_reader = PdfReader(pdf_file)
				text = ""
				for page in pdf_reader.pages:
					text += page.extract_text() + "\n"
				return text.strip()
			
			elif file_ext.endswith(".docx") or content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
				# Extract from DOCX
				docx_file = io.BytesIO(file_bytes)
				doc = Document(docx_file)
				text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
				return text.strip()
			
			else:
				raise ValueError(f"Unsupported file type: {file_ext}")
				
		except Exception as exc:
			logger.error(f"Text extraction failed: {exc}", exc_info=True)
			raise

	def _parse_response_text(self, text: str) -> Dict[str, Any]:
		try:
			# Clean up response text (remove markdown code blocks if present)
			cleaned_text = text.strip()
			if cleaned_text.startswith("```"):
				# Remove markdown code block syntax
				lines = cleaned_text.split("\n")
				cleaned_text = "\n".join(lines[1:-1]) if len(lines) > 2 else cleaned_text
			
			return json.loads(cleaned_text)
		except Exception as exc:
			logger.warning(f"Failed to parse JSON response: {exc}")
			return {
				"full_name": None,
				"previous_institute": None,
				"field_of_study": None,
				"gpa": None,
				"summary": text or "No summary returned.",
				"key_skills": [],
			}


class AIAdvisorChatView(APIView):
	"""AI Advisor chat endpoint for conversational university guidance"""
	
	def post(self, request, *args, **kwargs):
		if not settings.GEMINI_API_KEY:
			return Response({"error": "Gemini API key is not configured."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
		
		profile = request.data.get("profile", {})
		chat_history = request.data.get("chat_history", [])
		user_message = request.data.get("message", "")
		
		if not user_message:
			return Response({"error": "No message provided."}, status=status.HTTP_400_BAD_REQUEST)
		
		try:
			genai.configure(api_key=settings.GEMINI_API_KEY)
			model = genai.GenerativeModel("models/gemini-2.5-flash")
			
			# Build conversation context - SIMPLE QUESTIONS ONLY
			context = f"""You are a helpful University Advisor. Ask SIMPLE, DIRECT questions to help students find universities.

Student: {profile.get('full_name', 'N/A')}
Field of Study: {profile.get('field_of_study', 'N/A')}

IMPORTANT RULES:
1. Ask ONE simple question at a time in this EXACT order:
   - First: Ask about COUNTRY preference
   - Second: Ask about SUBJECT/SPECIALIZATION preference (even if field is known, ask for specific area)
   - Third: Ask about BUDGET range
   - Fourth: Ask about DEGREE level (Bachelor/Master/PhD)
   - Fifth: Ask about ENGLISH level (IELTS, TOEFL, Duolingo scores - pick one or say flexible)
2. Keep responses VERY SHORT (1 sentence only)
3. After getting ALL 5 answers (country, subject, budget, degree, english), say: "Perfect! Let me find the best universities for you." and add "READY_TO_RECOMMEND"
4. DO NOT skip any question
5. DO NOT ask complex questions

Example questions:
- "Which country would you like to study in?"
- "What specific subject or specialization interests you in {profile.get('field_of_study', 'your field')}?"
- "What's your budget per year?"
- "Which degree level? (Bachelor, Master, or PhD)"
- "What's your English proficiency? (IELTS, TOEFL, Duolingo, or Flexible)"

Be friendly but brief (only 1 sentence per response)."""


			# Build chat history for context
			full_prompt = context + "\n\nConversation:\n"
			for msg in chat_history:
				role = msg.get("role", "user")
				content = msg.get("content", "")
				full_prompt += f"{role.capitalize()}: {content}\n"
			
			full_prompt += f"User: {user_message}\nAssistant:"
			
			result = model.generate_content(full_prompt)
			response_text = getattr(result, "text", "").strip()
			
			# Check if ready to recommend
			ready_to_recommend = "READY_TO_RECOMMEND" in response_text
			response_text = response_text.replace("READY_TO_RECOMMEND", "").strip()
			
			return Response({
				"message": response_text,
				"ready_to_recommend": ready_to_recommend
			}, status=status.HTTP_200_OK)
			
		except google_exceptions.ResourceExhausted as exc:
			logger.warning(f"Gemini API quota exceeded: {exc}")
			return Response(
				{"error": "API quota exceeded. The Gemini API free tier limit has been reached for today. Please upgrade your plan or try again tomorrow when the quota resets.", "ready_to_recommend": False}, 
				status=status.HTTP_429_TOO_MANY_REQUESTS
			)
		except Exception as exc:
			logger.error(f"AI Advisor request failed: {exc}", exc_info=True)
			return Response(
				{"error": f"Advisor chat failed: {str(exc)}", "ready_to_recommend": False}, 
				status=status.HTTP_500_INTERNAL_SERVER_ERROR
			)


class UniversityRecommendationView(APIView):
	"""Generate university recommendations based on student profile and preferences"""
	
	def post(self, request, *args, **kwargs):
		profile = request.data.get("profile", {})
		preferences = request.data.get("preferences", {})
		
		try:
			logger.info(f"Generating recommendations for profile: {profile.get('full_name')}")
			logger.info(f"Preferences: {preferences}")
			
			# Get courses from database
			courses_queryset = Course.objects.select_related('university').all()
			
			# Apply filters based on preferences
			has_filters = False
			country = preferences.get("country", "").strip()
			if country:
				has_filters = True
				# Try multiple country matching strategies
				courses_queryset = courses_queryset.filter(
					models.Q(university__country__icontains=country) |
					models.Q(country__icontains=country)
				)
				logger.info(f"Filtered by country: {country}, found {courses_queryset.count()} courses")
			
			degree = preferences.get("degree", "").strip()
			if degree:
				has_filters = True
				# More strict degree matching - look for exact degree type
				degree_keywords = {
					'bachelor': ['bachelor', 'b.s.', 'b.a.', 'b.sc', 'undergrad'],
					'master': ['master', 'm.s.', 'm.a.', 'm.sc', 'msc', 'graduate', 'postgrad'],
					'phd': ['phd', 'ph.d', 'doctorate', 'doctoral']
				}
				
				degree_lower = degree.lower()
				degree_filter = None
				
				for deg_key, keywords in degree_keywords.items():
					if any(kw in degree_lower for kw in keywords):
						degree_filter = deg_key
						break
				
				if degree_filter:
					# Build filter for degree keywords
					degree_q = models.Q()
					for keyword in degree_keywords[degree_filter]:
						degree_q |= models.Q(degree__icontains=keyword)
					courses_queryset = courses_queryset.filter(degree_q)
					logger.info(f"Filtered by degree: {degree} ({degree_filter}), found {courses_queryset.count()} courses")
			
			# Filter by budget
			budget_min = preferences.get("budget_min")
			budget_max = preferences.get("budget_max")
			if budget_min or budget_max:
				has_filters = True
				if budget_min and budget_max:
					courses_queryset = courses_queryset.filter(
						tuition_usd__gte=budget_min,
						tuition_usd__lte=budget_max
					)
					logger.info(f"Filtered by budget: ${budget_min}-${budget_max}, found {courses_queryset.count()} courses")
				elif budget_max:
					courses_queryset = courses_queryset.filter(tuition_usd__lte=budget_max)
					logger.info(f"Filtered by max budget: ${budget_max}, found {courses_queryset.count()} courses")
				elif budget_min:
					courses_queryset = courses_queryset.filter(tuition_usd__gte=budget_min)
					logger.info(f"Filtered by min budget: ${budget_min}, found {courses_queryset.count()} courses")
			
			# Filter by specialization (if provided, use it instead of general field)
			specialization = preferences.get("specialization", "").strip()
			field = profile.get("field_of_study", "").strip()
			
			search_term = specialization if specialization else field
			if search_term:
				has_filters = True
				field_filtered = courses_queryset.filter(
					models.Q(name__icontains=search_term) |
					models.Q(program_type__icontains=search_term)
				)
				logger.info(f"Filtered by {('specialization' if specialization else 'field')}: {search_term}, found {field_filtered.count()} courses")
				
				# If field filtering returns results, use it; otherwise keep broader results
				if field_filtered.count() > 0:
					courses_queryset = field_filtered
				
			# If no filters applied or results are too few, get diverse popular courses
			if not has_filters or courses_queryset.count() < 15:
				logger.info("Getting diverse courses to ensure minimum results")
				search_term = specialization if specialization else field
				if search_term:
					# At least try to match the specialization/field
					courses_queryset = Course.objects.select_related('university').filter(
						models.Q(name__icontains=search_term) |
						models.Q(program_type__icontains=search_term)
					)[:30]
				else:
					# Get popular courses from top universities
					courses_queryset = Course.objects.select_related('university').all()[:30]
			
			# Get up to 30 courses, we'll return 15-20
			courses = list(courses_queryset[:30])
			logger.info(f"Total courses to recommend: {len(courses)}")
			
			if not courses:
				logger.warning("No courses found matching criteria")
				return Response({
					"recommendations": [],
					"total": 0,
					"message": "No courses found matching your criteria. Try adjusting your preferences."
				}, status=status.HTTP_200_OK)
			
			# Build recommendations from filtered courses (15-20 courses)
			recommendations = []
			for course in courses[:20]:  # Top 20
				try:
					recommendations.append({
						"id": course.id,
						"program_name": course.name,
						"university_id": course.university.id if course.university else None,
						"university_name": course.university.name if course.university else "Unknown",
						"country": course.university.country if course.university else course.country or "Unknown",
						"city": course.university.city if course.university else course.city or "Unknown",
						"degree": course.degree or "N/A",
						"duration": f"{course.duration_years} years" if course.duration_years else "N/A",
						"tuition_usd": float(course.tuition_usd) if course.tuition_usd else 0,
						"ielts": float(course.ielts) if course.ielts else 0,
						"toefl": float(course.toefl) if course.toefl else 0,
						"duolingo": float(course.duolingo) if course.duolingo else 0,
						"logo": course.university.logo_url if course.university and course.university.logo_url else "",
						"website_url": course.website_url or (course.university.website_url if course.university else "")
					})
				except Exception as course_exc:
					logger.error(f"Error processing course {course.id}: {course_exc}")
					continue
			
			logger.info(f"Successfully generated {len(recommendations)} recommendations")
			
			return Response({
				"recommendations": recommendations,
				"total": len(recommendations)
			}, status=status.HTTP_200_OK)
		
		except Exception as exc:
			logger.error(f"Recommendation generation failed: {exc}", exc_info=True)
			return Response(
				{"error": f"Failed to generate recommendations: {str(exc)}"}, 
				status=status.HTTP_500_INTERNAL_SERVER_ERROR
			)
