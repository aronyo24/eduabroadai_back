/**
 * ============================================================================
 * EduAbroad AI - TypeScript Type Definitions
 * ============================================================================
 * 
 * This file contains all TypeScript interfaces and types used throughout
 * the EduAbroad AI application.
 * 
 * Usage:
 *   import type { University, Course } from '@/lib/types';
 */

// ============================================================================
// UNIVERSITY TYPES
// ============================================================================

/**
 * University data structure
 * Represents a university/institution in the system
 * 
 * @property id - Unique identifier (string or number)
 * @property name - University name
 * @property country - Country where university is located
 * @property city - City where university is located
 * @property logo - URL to university logo image
 * @property website_url - Optional university website URL
 * @property total_courses - Optional count of courses offered
 * @property courses - Optional array of courses offered by this university
 */
export interface University {
    id: string | number;
    name: string;
    country: string;
    city: string;
    logo: string;
    website_url?: string;
    total_courses?: number;
    courses?: Course[];
}

// ============================================================================
// COURSE TYPES
// ============================================================================

/**
 * Course/Program data structure
 * Represents an academic program offered by a university
 * 
 * @property id - Unique identifier (string or number)
 * @property course_id - Optional course reference ID
 * @property program_name - Name of the academic program
 * @property university_id - ID of the university offering this course
 * @property university_name - Name of the university
 * @property degree - Type of degree (Bachelor's, Master's, PhD, etc.)
 * @property duration - Duration as text (e.g., "2 years")
 * @property duration_years - Optional duration in years
 * @property duration_months - Optional duration in months
 * @property tuition_usd - Tuition fee in USD
 * @property ielts - Required IELTS score
 * @property toefl - Optional required TOEFL score
 * @property duolingo - Optional required Duolingo score
 * @property website_url - Optional course application URL
 * @property logo - URL to university logo
 * @property attendance - Optional attendance mode (Full-time, Part-time, etc.)
 * @property country - Optional country name
 * @property city - Optional city name
 * @property programName - CamelCase alias for program_name (backwards compatibility)
 * @property universityName - CamelCase alias for university_name
 * @property universityId - CamelCase alias for university_id
 * @property tuitionUSD - CamelCase alias for tuition_usd
 */
export interface Course {
    id: string | number;
    course_id?: string;
    program_name: string;
    university_id: string | number;
    university_name: string;
    degree: string;
    duration?: string;
    duration_years?: number;
    duration_months?: number;
    tuition_usd: number;
    ielts: number;
    toefl?: number;
    duolingo?: number;
    website_url?: string;
    logo: string;
    attendance?: string;
    country?: string;
    city?: string;
    // Backwards compatibility aliases (camelCase)
    programName?: string;
    universityName?: string;
    universityId?: string | number;
    tuitionUSD?: number;
}

// ============================================================================
// RESUME ANALYSIS TYPES
// ============================================================================

/**
 * Resume Analysis Result
 * Data extracted from student's resume
 * 
 * @property full_name - Student's full name extracted from resume
 * @property previous_institute - Most recent university/college attended
 * @property field_of_study - Major, degree, or field of study
 * @property gpa - GPA or grade (e.g., "3.85 / 4.0" or "85%")
 * @property summary - 2-sentence summary of the candidate
 * @property key_skills - Array of key skills identified
 */
export interface ResumeAnalysisResult {
    full_name: string | null;
    previous_institute: string | null;
    field_of_study: string | null;
    gpa: string | null;
    summary: string;
    key_skills: string[];
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Generic API response wrapper
 * Used for standardized API responses
 * 
 * @template T - The type of data returned
 * @property data - The actual data payload
 * @property error - Optional error message
 * @property status - HTTP status code
 */
export interface ApiResponse<T> {
    data: T;
    error?: string;
    status: number;
}

/**
 * Paginated API response
 * Used when API returns paginated results
 * 
 * @template T - The type of items in results array
 * @property count - Total number of items
 * @property next - URL to next page (null if last page)
 * @property previous - URL to previous page (null if first page)
 * @property results - Array of items for current page
 */
export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

// ============================================================================
// FILTER/SEARCH TYPES
// ============================================================================

/**
 * University search/filter parameters
 */
export interface UniversityFilters {
    search?: string;
    country?: string;
}

/**
 * Course search/filter parameters
 */
export interface CourseFilters {
    search?: string;
    university?: string | number;
    country?: string;
    degree?: string;
    min_tuition?: number;
    max_tuition?: number;
}

// ============================================================================
// FORM DATA TYPES
// ============================================================================

/**
 * Student profile data
 * Used for personalized recommendations
 */
export interface StudentProfile {
    id?: string | number;
    name: string;
    email: string;
    country: string;
    education_level: string;
    field_of_interest: string;
    budget?: number;
    ielts_score?: number;
    toefl_score?: number;
    gpa?: number;
}

/**
 * Application data
 * Used when student applies to a program
 */
export interface Application {
    id?: string | number;
    student_id: string | number;
    course_id: string | number;
    status: 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected';
    submitted_at?: string;
    updated_at?: string;
}
