# EduTrack – Student Learning and Performance Analytics Platform

EduTrack is a full-stack web application designed to improve the learning experience through course management, AI-powered question generation, online assessments, automatic grading, and student performance analytics.

The platform provides three user roles: **Admin, Instructor, and Student**, each with role-specific features and access permissions.

## Live Application

- **Frontend:** https://edu-track-tau-six.vercel.app/
- **Backend:** https://edutrack-backend-9o8a.onrender.com
- **GitHub Repository:** https://github.com/Usha-dev-sree/EduTrack

## Features

### 1. Admin

- View dashboard statistics.
- View all registered users.
- Search and filter users.
- Manage user roles.
- Monitor total users, students, instructors, courses, and assessments.

### 2. Instructor

- Create and manage courses.
- Upload and manage learning materials.
- Create and manage question banks.
- Generate multiple-choice questions using Google Gemini AI.
- Review, approve, or reject AI-generated questions.
- Create and publish assessments.
- Release assessment results.
- Manage assessment questions and monitor student assessments.

### 3. Student

- Register and log in securely.
- View available courses and enroll in courses.
- Access course learning materials.
- Attempt timed multiple-choice assessments.
- Submit assessments and receive automatically calculated scores.
- View results after instructor release.
- Track topic-wise performance.
- Receive recommendations for topics requiring improvement.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| AI Integration | Google Gemini API |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Project Structure

```text
EduTrack/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Usha-dev-sree/EduTrack.git
cd EduTrack
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

TEST_ADMIN_EMAIL=your_admin_email
TEST_ADMIN_PASSWORD=your_admin_password
TEST_INSTRUCTOR_EMAIL=your_instructor_email
TEST_INSTRUCTOR_PASSWORD=your_instructor_password
```

Replace the placeholder values with your own credentials. Never upload the `.env` file or expose API keys, passwords, or database credentials on GitHub.

Start the backend server:

```bash
npm start
```

The backend runs locally at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 4. Frontend Environment Configuration

The frontend uses the `VITE_API_URL` environment variable to communicate with the backend.

For local development, the default API URL is:

```env
VITE_API_URL=http://localhost:5000/api
```

For production deployment, configure the following environment variable in Vercel:

```env
VITE_API_URL=https://edutrack-backend-9o8a.onrender.com/api
```

## Production Deployment

EduTrack is deployed using the following services:

- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render
- **Database Hosting:** MongoDB Atlas

The React frontend communicates with the Express backend through REST APIs. MongoDB Atlas stores user information, courses, learning materials, questions, assessments, submissions, and performance data.

The backend exposes a health-check endpoint:

`https://edutrack-backend-9o8a.onrender.com/api/health`

## AI Integration

EduTrack integrates the Google Gemini API to generate educational multiple-choice questions based on instructor-provided topics.

The AI question generation workflow includes:

1. Instructor selects a course and enters a topic.
2. The application sends the topic and question count to the backend.
3. The backend communicates with the Gemini API.
4. Generated questions are stored in MongoDB with pending status.
5. Instructors review and approve or reject the generated questions.
6. Only approved questions can be used in assessments.

AI-generated content may require verification for accuracy. Instructor approval helps ensure the quality of assessment questions.

## Security and Assessment Rules

- Passwords are hashed using bcrypt.
- JWT-based authentication is implemented.
- Role-based access control restricts protected operations.
- Students can access assessments for courses in which they are enrolled.
- Assessment timers use server-side expiry timestamps and persist across page refreshes.
- Duplicate assessment submissions are prevented.
- Correct answers are not exposed during active assessments.
- Assessment results remain hidden until released by the instructor.
- Admin, instructor, and student operations are restricted according to their roles.

## Assessment and Performance Analytics

EduTrack provides timed MCQ assessments and automatic grading.

After a student submits an assessment:

- Answers are evaluated by the backend.
- Scores and percentages are calculated automatically.
- Results are stored in MongoDB.
- Students can view results after the instructor releases them.

The analytics module calculates topic-wise student performance using assessment submission data.

Topics where student performance is below 50% are identified, and recommendations are provided to encourage revision and additional practice.

## AI Usage Declaration

Google Gemini AI is integrated into EduTrack for generating educational multiple-choice questions.

AI-generated questions are stored with pending status and require instructor review and approval before being used in assessments.

AI assistance was also used during development for technical guidance, debugging, code explanations, and implementation support.

All AI-generated content is subject to verification.

## Current Limitations

- Render's free backend instance may spin down after inactivity, resulting in a delay during the first request.
- AI question generation depends on Gemini API availability and valid API credentials.
- Analytics depend on recorded assessment submissions and released results.
- Learning recommendations currently use a simple 50% performance threshold.
- The application currently supports multiple-choice question assessments.

## Future Enhancements

- Add advanced student performance reports and visualizations.
- Support additional assessment question types.
- Improve personalized learning recommendations using AI.
- Add downloadable student performance reports.
- Improve the user interface and mobile responsiveness.
- Introduce additional learning analytics and progress tracking features.

## Repository

**GitHub:** https://github.com/Usha-dev-sree/EduTrack

**Live Application:** https://edu-track-tau-six.vercel.app/

---

**Developed as a Full-Stack Student Learning and Performance Analytics Platform.**