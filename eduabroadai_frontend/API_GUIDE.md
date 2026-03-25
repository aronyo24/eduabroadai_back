# EduAbroad AI - API Integration Guide

## 📚 Quick Start

This guide explains how the frontend connects to the backend API and how to use it.

## 🔧 Setup

### 1. Configure API URL

Create a `.env` file in the `eduabroadai` folder:

```bash
cp .env.example .env
```

Then edit `.env` and set your API URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 2. Start the Backend

Make sure your Django backend is running:

```bash
cd eduabroadai_api
source myenv/bin/activate
python manage.py runserver
```

### 3. Start the Frontend

```bash
cd eduabroadai
npm run dev
```

## 📖 API Usage Examples

All API functions are located in `src/lib/api.ts` and use Axios for HTTP requests.
TypeScript type definitions are in `src/lib/types.ts`.

**📘 For detailed type documentation, see [TYPES_GUIDE.md](./TYPES_GUIDE.md)**

### Import API Functions and Types

```typescript
// Import API functions
import { 
  getUniversities, 
  getUniversityById,
  getCourses,
  getCourseById,
  getCoursesByUniversity 
} from '@/lib/api';

// Import TypeScript types (Option 1 - from types.ts)
import type { University, Course } from '@/lib/types';

// Or import types from api.ts (Option 2 - convenience re-export)
import type { University, Course } from '@/lib/api';
```
```

### Universities

#### Get All Universities

```typescript
// Get all universities
const universities = await getUniversities();

// Search by name
const results = await getUniversities('Harvard');

// Filter by country
const ukUniversities = await getUniversities('', 'UK');

// Search and filter combined
const results = await getUniversities('University', 'USA');
```

#### Get Single University

```typescript
const university = await getUniversityById(123);

// Access university data
console.log(university.name);
console.log(university.country);
console.log(university.total_courses);
```

### Courses

#### Get All Courses

```typescript
// Get all courses
const courses = await getCourses();

// Search by program name
const csCourses = await getCourses('Computer Science');

// Filter by university
const universityCourses = await getCourses('', 123);

// Filter by country
const ukCourses = await getCourses('', '', 'UK');
```

#### Get Single Course

```typescript
const course = await getCourseById(456);

// Access course data
console.log(course.program_name);
console.log(course.tuition_usd);
console.log(course.ielts);
```

#### Get Courses by University

```typescript
// Convenience function
const courses = await getCoursesByUniversity(123);
```

## 🎯 Using in React Components

### Example: University List Page

```typescript
import { useState, useEffect } from 'react';
import { getUniversities } from '@/lib/api';
import type { University } from '@/lib/api';

function UniversityList() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUniversities();
      setUniversities(data);
    } catch (err) {
      setError('Failed to load universities');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {universities.map(uni => (
        <div key={uni.id}>{uni.name}</div>
      ))}
    </div>
  );
}
```

### Example: With Search/Filter

```typescript
function UniversitySearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [country, setCountry] = useState('');
  const [universities, setUniversities] = useState<University[]>([]);

  const handleSearch = async () => {
    try {
      const results = await getUniversities(searchTerm, country);
      setUniversities(results);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <div>
      <input 
        value={searchTerm} 
        onChange={(e) => setSearchTerm(e.target.value)} 
        placeholder="Search universities..."
      />
      <input 
        value={country} 
        onChange={(e) => setCountry(e.target.value)} 
        placeholder="Country..."
      />
      <button onClick={handleSearch}>Search</button>
      
      {/* Display results */}
    </div>
  );
}
```

## 📊 Data Types

**💡 All TypeScript types are defined in `src/lib/types.ts`**

For comprehensive type documentation and examples, see **[TYPES_GUIDE.md](./TYPES_GUIDE.md)**

### Quick Reference

#### University Interface

```typescript
interface University {
  id: string | number;
  name: string;
  country: string;
  city: string;
  logo: string;
  website_url?: string;
  total_courses?: number;
  courses?: Course[];
}
```

#### Course Interface

```typescript
interface Course {
  id: string | number;
  course_id?: string;
  program_name: string;
  university_id: string | number;
  university_name: string;
  degree: string;
  duration: string;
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
  // Camel case aliases for compatibility
  programName?: string;
  universityName?: string;
  universityId?: string | number;
  tuitionUSD?: number;
}
```

## 🔌 API Endpoints

The frontend connects to these backend endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/universities/` | GET | List all universities |
| `/api/universities/:id/` | GET | Get university details |
| `/api/courses/` | GET | List all courses |
| `/api/courses/:id/` | GET | Get course details |

### Query Parameters

**Universities:**
- `search` - Search by university name
- `country` - Filter by country

**Courses:**
- `search` - Search by program name
- `university` - Filter by university ID
- `country` - Filter by country

## ⚡ Advanced Usage

### Custom API Calls

For endpoints not covered by the helper functions, use the axios client directly:

```typescript
import { apiClient } from '@/lib/api';

// Custom GET request
const response = await apiClient.get('/custom-endpoint');

// Custom POST request
const response = await apiClient.post('/submit-application', {
  student_id: 123,
  program_id: 456
});

// With query parameters
const response = await apiClient.get('/endpoint', {
  params: { filter: 'value' }
});
```

## 🐛 Error Handling

All API functions throw errors that should be caught:

```typescript
try {
  const data = await getUniversities();
} catch (error) {
  // Error is automatically logged by the API client
  // Handle the error in your component
  console.error('Failed to fetch:', error);
  
  // Show error message to user
  setError(error.message);
}
```

Error types:
- **Server Error** - Backend returned error status (500, 404, etc.)
- **Network Error** - Cannot reach backend server
- **Timeout Error** - Request took longer than 10 seconds

## 💡 Tips for Developers

1. **Always handle loading states** - API calls are async
2. **Always handle errors** - Network can fail
3. **Use TypeScript types** - Import `University` and `Course` types
4. **Check .env configuration** - Make sure API URL is correct
5. **Check backend is running** - Frontend needs backend to work
6. **Use browser DevTools** - Check Network tab for API calls

## 🔍 Debugging

### Check API Connection

1. Open browser DevTools (F12)
2. Go to Network tab
3. Filter by "Fetch/XHR"
4. Look for requests to your API URL
5. Check status codes (200 = success)

### Common Issues

**"Network Error: Unable to reach server"**
- Backend is not running
- Wrong API URL in .env
- CORS issues (backend needs CORS configured)

**"Server error: 404"**
- Endpoint doesn't exist
- Check backend URLs match frontend

**"Server error: 500"**
- Backend error
- Check Django logs

## 📞 Need Help?

Check:
1. This guide
2. Code comments in `src/lib/api.ts`
3. Example pages in `src/pages/`
4. Backend API documentation

---

Happy Coding! 🚀
