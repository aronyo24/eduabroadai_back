# EduAbroad AI - Frontend

Modern web application for exploring universities and courses abroad, built with React, TypeScript, and Vite.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Connection

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and set your backend API URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📁 Project Structure

```
eduabroadai/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components (routes)
│   ├── lib/            # Utilities and API configuration
│   │   ├── api.ts      # 🔌 API functions (Axios)
│   │   ├── types.ts    # 📘 TypeScript interfaces
│   │   └── utils.ts    # Helper utilities
│   └── assets/         # Images and static files
├── public/             # Public assets
├── .env.example        # Environment variables template
├── API_GUIDE.md        # 📚 Complete API documentation
├── TYPES_GUIDE.md      # 📘 TypeScript types documentation
└── package.json
```

## 🔌 API Integration

This project uses **Axios** for all API connections. 

- **API Functions:** `src/lib/api.ts`
- **TypeScript Types:** `src/lib/types.ts`

### Quick Example

```typescript
// Import API functions
import { getUniversities, getCourses } from '@/lib/api';

// Import types (option 1 - from types.ts)
import type { University, Course } from '@/lib/types';

// Or import types from api.ts (option 2 - re-exported for convenience)
import type { University, Course } from '@/lib/api';

// Fetch universities
const universities: University[] = await getUniversities();

// Search courses
const courses: Course[] = await getCourses('Computer Science');
```

**📖 For complete documentation:**
- **API Functions:** [API_GUIDE.md](./API_GUIDE.md)
- **TypeScript Types:** [TYPES_GUIDE.md](./TYPES_GUIDE.md)

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router** - Navigation
- **Radix UI** - Accessible components
- **Lucide React** - Icons

## 📚 Developer Guide

### Making API Calls

All API functions are in `src/lib/api.ts`:

```typescript
// Universities
getUniversities(search?, country?)
getUniversityById(id)

// Courses  
getCourses(search?, university?, country?)
getCourseById(id)
getCoursesByUniversity(universityId)
```

### TypeScript Types

All type definitions are in `src/lib/types.ts`:

```typescript
// Import types
import type { University, Course } from '@/lib/types';

// Or use them directly in your components
const [universities, setUniversities] = useState<University[]>([]);
```

See [TYPES_GUIDE.md](./TYPES_GUIDE.md) for complete type documentation.

### Error Handling

```typescript
try {
  const data = await getUniversities();
  setUniversities(data);
} catch (error) {
  console.error('Failed to fetch:', error);
  setError(error.message);
}
```

For more examples, check the existing pages in `src/pages/`.

## 🐛 Troubleshooting

**API connection issues?**
1. Make sure backend is running (`python manage.py runserver`)
2. Check `.env` file has correct API URL
3. Open browser DevTools → Network tab to see API requests

**Build errors?**
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## 📖 Documentation

- [API Integration Guide](./API_GUIDE.md) - Complete API documentation
- [Commands Reference](../COMMANDS_REFERENCE.md) - All available commands
- [Integration Summary](../INTEGRATION_SUMMARY.md) - System overview

---

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
