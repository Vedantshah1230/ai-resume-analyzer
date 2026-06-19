# AI Resume Analyzer 🚀

An AI-powered Resume Analyzer built with Next.js and Google Gemini that evaluates resumes against job descriptions, provides ATS compatibility scores, identifies missing skills, and suggests improvements to increase interview chances.

## Features

✨ ATS Score Analysis
✨ Resume vs Job Description Matching
✨ AI-Powered Skill Gap Detection
✨ Missing Keywords Identification
✨ Strengths & Weaknesses Analysis
✨ Actionable Resume Improvement Suggestions
✨ Google Gemini AI Integration
✨ PDF Resume Upload Support
✨ Responsive Modern UI

## Tech Stack

### Frontend

* Next.js 15
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js API Routes
* Google Gemini API

### Libraries

* pdf-parse
* @google/generative-ai

## How It Works

1. Upload your resume (PDF).
2. Paste the target job description.
3. The system extracts resume content.
4. Gemini AI analyzes the resume against the job description.
5. The application generates:

   * ATS Match Score
   * Keyword Match Analysis
   * Missing Skills Report
   * Strengths & Weaknesses
   * Resume Improvement Suggestions

## Installation

Clone the repository:

```bash
git clone https://github.com/yourusername/ai-resume-analyzer.git
cd ai-resume-analyzer
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Run locally:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

| Variable       | Description           |
| -------------- | --------------------- |
| GEMINI_API_KEY | Google Gemini API Key |

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── analyze/
│   └── page.tsx
├── components/
├── lib/
│   ├── analyzer.ts
│   └── gemini.ts
└── styles/
```

## Future Improvements

* Resume Rewrite Suggestions
* Cover Letter Generator
* Multi-Resume Comparison
* Job Recommendation System
* Resume Templates
* Export Analysis as PDF
* LinkedIn Profile Optimization

## Screenshots

Add screenshots of:

* Home Page
* Resume Upload Interface
* Analysis Dashboard
* ATS Score Report

## Deployment

The application can be deployed on:

* Vercel
* Netlify
* AWS Amplify

## Author

Vedant Shah

## License

This project is licensed under the MIT License.

---

⭐ If you found this project useful, consider giving it a star on GitHub.
