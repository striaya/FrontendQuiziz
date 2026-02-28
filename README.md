# Web Tech Studio - Frontend (React 18)

## Setup Instructions

### Requirements
- Node.js 18+
- npm

### Installation Steps

```bash
# 1. Navigate to FRONTEND folder
cd XX_SERVER_MODULE/FRONTEND

# 2. Install dependencies
npm install

# 3. Copy env file and set API URL
cp .env.example .env
# Edit .env: VITE_API_URL=http://your-backend-url/api

# 4. Development
npm run dev

# 5. Build for production
npm run build
# Output will be in /dist folder
```

### For LKS Competition Setup
The Frontend should be accessible at: `<host>/XX_SERVER_MODULE/FRONTEND`

After building:
1. Copy `dist/` contents to your web server path
2. Configure your web server to serve the frontend at the correct path

### Pages
| Path | Description |
|------|-------------|
| `/` | Home - shows enrolled & available courses |
| `/register` | User registration |
| `/login` | User login |
| `/:course_slug` | Course detail page |
| `/:course_slug/lessons/:id` | Lesson page |
| `/:course_slug/jump/:id` | Jump mode - complete set |
| `/*` | 404 Not Found |

### Features
- ✅ Authentication (Register/Login/Logout)
- ✅ View all published courses
- ✅ Enroll in courses
- ✅ Track learning progress with progress bar
- ✅ Lesson badge status: Completed / Current / Locked
- ✅ Learn content with Continue button
- ✅ Quiz with 4 options - must answer correctly to proceed
- ✅ Jump mode - complete entire set at once
- ✅ Certificate displayed on 100% course completion
- ✅ Dynamic document title per page
- ✅ 404 page with Back to Home button
