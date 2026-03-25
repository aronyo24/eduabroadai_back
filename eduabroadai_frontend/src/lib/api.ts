/**
 * ============================================================================
 * EduAbroad AI - API Configuration
 * ============================================================================
 * 
 * This file contains all API calls for the EduAbroad AI application.
 * It uses Axios for HTTP requests and provides a clean interface for
 * interacting with the backend API.
 * 
 * Structure:
 * 1. Configuration & Setup
 * 2. Universities API Functions
 * 3. Courses API Functions  
 * 4. Helper Functions
 * 
 * TypeScript types are in: src/lib/types.ts
 * 
 * Usage Example:
 *   import { getUniversities, getCourses } from '@/lib/api';
 *   import type { University, Course } from '@/lib/types';
 *   
 *   const universities = await getUniversities();
 *   const courses = await getCourses('computer science');
 */

import axios, { AxiosError } from 'axios';
import type { University, Course, ResumeAnalysisResult } from './types';

// Re-export types for convenience (so users can import from api.ts or types.ts)
export type { University, Course, ApiResponse, PaginatedResponse, UniversityFilters, CourseFilters, StudentProfile, Application } from './types';

// ============================================================================
// 1. API CONFIGURATION
// ============================================================================

/**
 * Base URL for all API requests
 * - Uses VITE_API_BASE_URL environment variable if set
 * - Falls back to localhost:8000 for development
 * 
 * To change API URL: Create .env file with VITE_API_BASE_URL=your-api-url
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Axios instance with pre-configured settings
 * - Base URL is automatically prepended to all requests
 * - Timeout set to 10 seconds  
 * - JSON content type header included
 */
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Response interceptor for global error handling
 * Logs errors and provides user-friendly error messages
 */
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        // Log error for debugging
        console.error('API Error:', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            message: error.message,
            data: error.response?.data,
        });
        
        // Throw error with user-friendly message
        if (error.response) {
            const data = error.response.data as any;
            const errorMsg = data?.error || `Server error: ${error.response.status}`;
            
            // Handle quota exceeded errors (429)
            if (error.response.status === 429) {
                throw new Error(`API Quota Exceeded: ${errorMsg}`);
            }
            
            throw new Error(errorMsg);
        } else if (error.request) {
            // Request made but no response received
            throw new Error('Network error: Unable to reach server');
        } else {
            // Something else went wrong
            throw new Error(error.message || 'An unexpected error occurred');
        }
    }
);

// ============================================================================
// 2. UNIVERSITIES API FUNCTIONS
// ============================================================================

/**
 * Fetch all universities with optional filtering
 * 
 * @param search - Search term to filter by university name
 * @param country - Filter by country name
 * @returns Array of University objects
 * 
 * @example
 * // Get all universities
 * const universities = await getUniversities();
 * 
 * // Search by name
 * const results = await getUniversities('Harvard');
 * 
 * // Filter by country
 * const ukUniversities = await getUniversities('', 'UK');
 */
export async function getUniversities(search?: string, country?: string): Promise<University[]> {
    try {
        // Build query parameters
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (country) params.country = country;

        // Make API call
        const response = await apiClient.get('/universities/', { params });

        // Handle different response formats (array or paginated)
        const data = response.data;
        const universities = Array.isArray(data) ? data : data.results || [];

        // Transform and return data
        return universities.map(transformUniversityFromApi);
    } catch (error) {
        console.error('Failed to fetch universities:', error);
        throw error;
    }
}

/**
 * Fetch a single university by ID
 * 
 * @param id - University ID
 * @returns University object with details
 * 
 * @example
 * const university = await getUniversityById(123);
 */
export async function getUniversityById(id: string | number): Promise<University> {
    try {
        const response = await apiClient.get(`/universities/${id}/`);
        return transformUniversityFromApi(response.data);
    } catch (error) {
        console.error(`Failed to fetch university ${id}:`, error);
        throw error;
    }
}

// ============================================================================
// 3. COURSES API FUNCTIONS
// ============================================================================

/**
 * Fetch all courses/programs with optional filtering
 * 
 * @param search - Search term to filter by program name
 * @param university - Filter by university ID
 * @param country - Filter by country name
 * @returns Array of Course objects
 * 
 * @example
 * // Get all courses
 * const courses = await getCourses();
 * 
 * // Search by program name
 * const results = await getCourses('Computer Science');
 * 
 * // Get courses from a specific university
 * const universityCourses = await getCourses('', 123);
 */
export async function getCourses(
    search?: string,
    university?: string | number,
    country?: string
): Promise<Course[]> {
    try {
        // Build query parameters
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (university) params.university = String(university);
        if (country) params.country = country;

        // Make API call
        const response = await apiClient.get('/courses/', { params });

        // Handle different response formats (array or paginated)
        const data = response.data;
        const courses = Array.isArray(data) ? data : data.results || [];

        // Transform and return data
        return courses.map(transformCourseFromApi);
    } catch (error) {
        console.error('Failed to fetch courses:', error);
        throw error;
    }
}

/**
 * Fetch a single course by ID
 * 
 * @param id - Course ID
 * @returns Course object with details
 * 
 * @example
 * const course = await getCourseById(456);
 */
export async function getCourseById(id: string | number): Promise<Course> {
    try {
        const response = await apiClient.get(`/courses/${id}/`);
        return transformCourseFromApi(response.data);
    } catch (error) {
        console.error(`Failed to fetch course ${id}:`, error);
        throw error;
    }
}

/**
 * Fetch all courses for a specific university
 * Convenience function that wraps getCourses()
 * 
 * @param universityId - University ID
 * @returns Array of Course objects for that university
 * 
 * @example
 * const courses = await getCoursesByUniversity(123);
 */
export async function getCoursesByUniversity(universityId: string | number): Promise<Course[]> {
    return getCourses(undefined, universityId);
}

// ============================================================================
// 4. RESUME ANALYSIS
// ============================================================================

export async function analyzeResume(file: File): Promise<ResumeAnalysisResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/analyze-resume/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data as ResumeAnalysisResult;
}

/**
 * Send message to AI Advisor and get response
 * 
 * @param profile - Student profile data
 * @param chatHistory - Previous conversation messages
 * @param message - New user message
 * @returns AI advisor response with ready_to_recommend flag
 */
export async function sendAdvisorMessage(
    profile: any,
    chatHistory: Array<{ role: string; content: string }>,
    message: string
): Promise<{ message: string; ready_to_recommend: boolean }> {
    const response = await apiClient.post('/advisor-chat/', {
        profile,
        chat_history: chatHistory,
        message,
    });

    return response.data;
}

/**
 * Get university recommendations based on student profile and preferences
 * 
 * @param profile - Student profile data
 * @param preferences - User preferences (country, degree, etc.)
 * @returns Array of recommended courses
 */
export async function getRecommendations(
    profile: any,
    preferences: any
): Promise<{ recommendations: Course[]; total: number }> {
    const response = await apiClient.post('/recommend-universities/', {
        profile,
        preferences,
    });

    return response.data;
}

// ============================================================================
// 5. HELPER FUNCTIONS (Data Transformation)
// ============================================================================

/**
 * Transform API response to University interface
 * Handles different field names and provides defaults
 * 
 * @private
 */
function transformUniversityFromApi(data: any): University {
    return {
        id: data.id,
        name: data.name,
        country: data.country,
        city: data.city,
        logo: data.logo || data.logo_url || '',
        website_url: data.website_url,
        total_courses: data.total_courses || 0,
        courses: data.courses ? data.courses.map(transformCourseFromApi) : undefined,
    };
}

/**
 * Transform API response to Course interface
 * Handles different field names and provides defaults
 * Also creates camelCase aliases for backwards compatibility
 * 
 * @private
 */
function transformCourseFromApi(data: any): Course {
    return {
        id: data.id,
        course_id: data.course_id,
        program_name: data.program_name || data.name,
        university_id: data.university_id,
        university_name: data.university_name,
        degree: data.degree,
        duration: data.duration,
        duration_years: data.duration_years,
        duration_months: data.duration_months,
        tuition_usd: data.tuition_usd || 0,
        ielts: data.ielts || 0,
        toefl: data.toefl,
        duolingo: data.duolingo,
        website_url: data.website_url,
        logo: data.logo || '',
        attendance: data.attendance,
        country: data.country,
        city: data.city,
        // Backwards compatibility aliases (camelCase)
        programName: data.program_name || data.name,
        universityName: data.university_name,
        universityId: data.university_id,
        tuitionUSD: data.tuition_usd || 0,
    };
}

// ============================================================================
// EXPORT AXIOS CLIENT (for advanced usage)
// ============================================================================

/**
 * Export the configured axios instance
 * Useful for making custom API calls not covered by the functions above
 * 
 * @example
 * import { apiClient } from '@/lib/api';
 * const response = await apiClient.post('/custom-endpoint', data);
 */
export { apiClient };
