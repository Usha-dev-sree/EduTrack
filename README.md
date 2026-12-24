# EduTrack – Student Learning and Performance Analytics Platform

EduTrack is a full-stack web application designed to improve the learning experience through course management, AI-powered question generation, online assessments, automatic grading, and student performance analytics.

The platform provides three user roles: Admin, Instructor, and Student.

## Features

### Admin
- View dashboard statistics.
- View all registered users.
- Search and filter users.
- Manage user roles.

### Instructor
- Create and manage courses.
- Upload learning materials.
- Create and manage question banks.
- Generate multiple-choice questions using Google Gemini AI.
- Review and approve or reject AI-generated questions.
- Create and publish assessments.
- Release assessment results.

### Student
- Register and log in securely.
- View and enroll in available courses.
- Access learning materials.
- Attempt timed MCQ assessments.
- Receive automatically calculated scores.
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
| Version Control | Git and GitHub |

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

### 1. Clone the Repository

```bash
git clone https://github.com/Usha-dev-sree/EduTrack.git
cd EduTrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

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

Add your own credentials. Never upload the `.env` file to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## AI Integration

EduTrack uses the Google Gemini API to generate multiple-choice questions based on instructor-provided topics.

AI-generated questions are saved with pending status. Instructors must review and approve questions before they can be used in assessments.

## Security and Assessment Rules

- Passwords are hashed using bcrypt.
- JWT-based authentication is implemented.
- Role-based access control restricts protected operations.
- Students can access assessments for enrolled courses.
- Assessment timers are maintained using server-side expiry timestamps.
- Duplicate assessment submissions are prevented.
- Correct answers are not exposed during an active assessment.
- Results remain hidden until released by the instructor.

## Performance Analytics

The platform calculates student performance using assessment submissions stored in MongoDB.

Topic-wise analytics identify areas where students score below 50% and provide recommendations for further practice.

## AI Usage Declaration

Google Gemini AI is integrated to generate educational multiple-choice questions.

AI-generated content is subject to instructor review and approval before being used in assessments. AI-generated output may require verification for accuracy.

AI assistance was also used during development for guidance, debugging, and implementation support.

## Current Limitations

- The application currently uses a local development configuration.
- Production deployment and live hosting are not yet configured.
- AI-generated questions depend on Gemini API availability and valid API credentials.
- Analytics depend on recorded assessment submissions and released results.

## Future Enhancements

- Deploy the application to cloud hosting.
- Add advanced performance reports.
- Support additional assessment question types.
- Improve student learning recommendations.

## Repository

GitHub: https://github.com/Usha-dev-sree/EduTrack

---

**Developed as a full-stack student learning and performance analytics project.**