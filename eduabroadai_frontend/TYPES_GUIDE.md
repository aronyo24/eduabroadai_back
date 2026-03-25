# TypeScript Type Definitions Guide

## 📁 File Structure

The TypeScript types are now organized in separate files for better maintainability:

```
src/lib/
├── types.ts       ← All TypeScript interfaces and types
└── api.ts         ← API functions (imports types from types.ts)
```

## 📖 How to Use

### Importing Types

You have **two options** for importing types:

**Option 1: Import from types.ts (recommended)**
```typescript
import type { University, Course } from '@/lib/types';
```

**Option 2: Import from api.ts (convenience re-export)**
```typescript
import type { University, Course } from '@/lib/api';
```

Both work the same! Use whichever feels more natural.

### Importing API Functions with Types

```typescript
// Import both functions and types
import { getUniversities, getCourses } from '@/lib/api';
import type { University, Course } from '@/lib/types';

// Use them together
const universities: University[] = await getUniversities();
const courses: Course[] = await getCourses();
```

## 📚 Available Types

### Core Types

| Type | Description | Location |
|------|-------------|----------|
| `University` | University/institution data | `lib/types.ts` |
| `Course` | Academic program/course data | `lib/types.ts` |
| `ApiResponse<T>` | Generic API response wrapper | `lib/types.ts` |
| `PaginatedResponse<T>` | Paginated API response | `lib/types.ts` |

### Filter Types

| Type | Description |
|------|-------------|
| `UniversityFilters` | Search/filter params for universities |
| `CourseFilters` | Search/filter params for courses |

### Form Data Types

| Type | Description |
|------|-------------|
| `StudentProfile` | Student information for recommendations |
| `Application` | Course application data |

## 💡 Type Examples

### University Type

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

**Usage:**
```typescript
const university: University = {
  id: 1,
  name: "Harvard University",
  country: "USA",
  city: "Cambridge",
  logo: "https://example.com/logo.png",
  total_courses: 150
};
```

### Course Type

```typescript
interface Course {
  id: string | number;
  program_name: string;
  university_name: string;
  degree: string;
  duration: string;
  tuition_usd: number;
  ielts: number;
  // ... more fields
}
```

**Usage:**
```typescript
const course: Course = {
  id: 1,
  program_name: "Master of Computer Science",
  university_name: "MIT",
  degree: "Master's",
  duration: "2 years",
  tuition_usd: 50000,
  ielts: 7.0
};
```

### Generic Types

```typescript
// API Response
const response: ApiResponse<University[]> = {
  data: universities,
  status: 200
};

// Paginated Response
const paginated: PaginatedResponse<Course> = {
  count: 100,
  next: "http://api.com/courses?page=2",
  previous: null,
  results: [course1, course2, course3]
};
```

## 🔧 Component Usage Examples

### University List Component

```typescript
import { useState, useEffect } from 'react';
import { getUniversities } from '@/lib/api';
import type { University } from '@/lib/types';

function UniversityList() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getUniversities();
        setUniversities(data);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div>
      {universities.map((uni: University) => (
        <div key={uni.id}>{uni.name}</div>
      ))}
    </div>
  );
}
```

### Course Card Component

```typescript
import type { Course } from '@/lib/types';

interface CourseCardProps {
  course: Course;
}

function CourseCard({ course }: CourseCardProps) {
  return (
    <div>
      <h3>{course.program_name}</h3>
      <p>{course.university_name}</p>
      <p>${course.tuition_usd}/year</p>
    </div>
  );
}
```

### Search Form with Filters

```typescript
import type { CourseFilters } from '@/lib/types';

function SearchForm() {
  const [filters, setFilters] = useState<CourseFilters>({
    search: '',
    country: '',
    min_tuition: 0,
    max_tuition: 100000
  });

  const handleSearch = async () => {
    const results = await getCourses(
      filters.search,
      undefined,
      filters.country
    );
  };

  return (/* form JSX */);
}
```

## 📝 Adding New Types

When you need to add new types:

1. **Open** `src/lib/types.ts`
2. **Add** your interface with JSDoc comments
3. **Export** the type
4. **Document** it in this guide (optional)

**Example:**

```typescript
// In src/lib/types.ts

/**
 * Scholarship data structure
 * Represents financial aid opportunities
 */
export interface Scholarship {
  id: string | number;
  name: string;
  amount_usd: number;
  deadline: string;
  eligibility: string;
  university_id?: string | number;
}
```

## ✅ Benefits of Separate Types File

1. **Better Organization** - All types in one place
2. **Easy to Find** - No searching through API code
3. **Reusability** - Import same types anywhere
4. **Maintainability** - Update types without touching API logic
5. **Documentation** - Types file serves as documentation
6. **No Circular Dependencies** - Clean import structure

## 🔍 Quick Reference

**Need to:**
- See all available types? → Open `src/lib/types.ts`
- Use a type in component? → `import type { TypeName } from '@/lib/types'`
- Use API function + type? → Import from both files
- Add new type? → Add to `src/lib/types.ts`

## 📖 Additional Resources

- [API Integration Guide](../API_GUIDE.md) - How to use API functions
- [Main README](../README.md) - Project setup and overview
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) - Learn TypeScript

---

**Pro Tip:** Your IDE will show all available types and their properties when you hover over them or use autocomplete! 🚀
