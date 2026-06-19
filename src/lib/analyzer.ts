// Comprehensive library of skills to check for match
export const SKILLS_LIBRARY = [
  // Frontend
  "React", "Angular", "Vue", "Next.js", "Nuxt.js", "Svelte", "HTML", "HTML5", "CSS", "CSS3", "Tailwind", "TailwindCSS", "Bootstrap", "SASS", "SCSS", "JavaScript", "TypeScript", "Redux", "Zustand", "Webpack", "Vite", "ESLint", "Babel", "GraphQL", "Apollo", "Responsive Design", "Flexbox", "Grid", "Web Performance", "Web Accessibility", "SEO",
  
  // Backend
  "Node.js", "Node", "Express", "Express.js", "NestJS", "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "Spring", "Go", "Golang", "Ruby on Rails", "Rails", "Ruby", "PHP", "Laravel", "C#", ".NET", "ASP.NET", "C++", "Rust",
  
  // Databases & Caching
  "SQL", "MySQL", "PostgreSQL", "Postgres", "SQLite", "MongoDB", "Mongoose", "Redis", "DynamoDB", "Firebase", "Firestore", "Prisma", "Sequelize", "Oracle", "Cassandra", "Elasticsearch",
  
  // DevOps & Cloud
  "AWS", "Amazon Web Services", "Azure", "GCP", "Google Cloud", "Google Cloud Platform", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "GitLab CI", "CircleCI", "Terraform", "Ansible", "Nginx", "Linux", "Unix", "Bash", "Shell scripting", "Serverless",
  
  // Mobile
  "React Native", "Flutter", "Swift", "SwiftUI", "Kotlin", "Objective-C", "iOS", "Android", "Mobile Development",
  
  // Data Science, ML & AI
  "Machine Learning", "Deep Learning", "AI", "Artificial Intelligence", "LLM", "NLP", "Computer Vision", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-Learn", "Data Analysis", "Data Visualization", "R", "Tableau", "PowerBI", "Apache Spark", "Hadoop",
  
  // Testing
  "Testing", "Unit Testing", "Integration Testing", "Jest", "Cypress", "Playwright", "Mocha", "Chai", "Selenium", "JUnit", "PyTest", "TDD", "BDD",
  
  // Concepts & Architecture
  "Agile", "Scrum", "REST API", "RESTful", "Microservices", "System Design", "Git", "GitHub", "GitLab", "Bitbucket", "MVC", "OOP", "Object-Oriented Programming", "Design Patterns", "Clean Code", "CI / CD", "Server-Side Rendering", "SSR", "Single Page Application", "SPA", "SaaS",
  
  // Soft Skills & Methodologies
  "Leadership", "Communication", "Teamwork", "Collaboration", "Problem Solving", "Critical Thinking", "Project Management", "Time Management", "Adaptability", "Mentorship", "Mentoring", "Agile Methodologies", "Product Management"
];

// Common Action Verbs that ATS systems love
export const ACTION_VERBS = [
  "managed", "led", "developed", "implemented", "designed", "created", "built", "optimized", "increased", "decreased", "improved", "launched", "coordinated", "collaborated", "executed", "architected", "formulated", "spearheaded", "engineered", "facilitated", "supervised", "automated", "streamlined", "accelerated", "maximized"
];

export interface AnalysisResult {
  score: number;
  categories: {
    keywordMatch: number;
    experienceRelevance: number;
    formatting: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: {
    type: "critical" | "warning" | "info";
    section: string;
    message: string;
    detail?: string;
  }[];
  summary: string;
}

/**
 * Perform a local, deterministic ATS analysis by parsing the text content
 */
export function analyzeResume(resumeText: string, jobDescText: string): AnalysisResult {
  const resumeLower = resumeText.toLowerCase();
  const jobDescLower = jobDescText.toLowerCase();

  // 1. Extract skills from Job Description that are present
  const jdSkills: string[] = [];
  SKILLS_LIBRARY.forEach(skill => {
    const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    if (regex.test(jobDescLower)) {
      jdSkills.push(skill);
    }
  });

  // 2. Identify which of those JD skills are in the resume vs missing
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  jdSkills.forEach(skill => {
    const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    if (regex.test(resumeLower)) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  // 3. Check for formatting signals
  const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(resumeText);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText);
  const hasLinkedIn = /linkedin\.com/i.test(resumeText);
  const hasGitHub = /github\.com/i.test(resumeText);

  // Count action verbs in the resume
  let actionVerbCount = 0;
  const actionVerbsFound: string[] = [];
  ACTION_VERBS.forEach(verb => {
    const regex = new RegExp(`\\b${verb}\\b`, 'i');
    if (regex.test(resumeLower)) {
      actionVerbCount++;
      actionVerbsFound.push(verb);
    }
  });

  // 4. Calculate Scores
  let keywordMatchScore = 100;
  if (jdSkills.length > 0) {
    keywordMatchScore = Math.round((matchedSkills.length / jdSkills.length) * 100);
  }

  let formattingScore = 0;
  if (hasEmail) formattingScore += 30;
  if (hasPhone) formattingScore += 30;
  if (hasLinkedIn || hasGitHub) formattingScore += 20;
  if (resumeText.length > 200) formattingScore += 20;

  let experienceRelevanceScore = 0;
  if (actionVerbCount >= 10) experienceRelevanceScore += 40;
  else if (actionVerbCount >= 5) experienceRelevanceScore += 25;
  else if (actionVerbCount >= 2) experienceRelevanceScore += 10;
  
  const resumeWordCount = resumeText.split(/\s+/).length;
  
  if (resumeWordCount >= 300 && resumeWordCount <= 800) {
    experienceRelevanceScore += 40;
  } else if (resumeWordCount > 800 && resumeWordCount <= 1200) {
    experienceRelevanceScore += 30;
  } else {
    experienceRelevanceScore += 15;
  }

  if (keywordMatchScore > 80) experienceRelevanceScore += 20;
  else if (keywordMatchScore > 50) experienceRelevanceScore += 15;
  else if (keywordMatchScore > 20) experienceRelevanceScore += 5;

  experienceRelevanceScore = Math.min(100, experienceRelevanceScore);

  const overallScore = Math.round(
    (keywordMatchScore * 0.50) + 
    (experienceRelevanceScore * 0.30) + 
    (formattingScore * 0.20)
  );

  // 5. Generate Strengths and Weaknesses
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  // Strengths evaluation
  if (matchedSkills.length > 0) {
    strengths.push(`Good skill alignment for core technologies: ${matchedSkills.slice(0, 3).join(", ")}.`);
  }
  if (hasEmail && hasPhone) {
    strengths.push("Essential contact details (email and phone) are clearly structured and parseable.");
  }
  if (hasLinkedIn || hasGitHub) {
    strengths.push("Includes links to professional online profiles, increasing visibility for technical evaluators.");
  }
  if (actionVerbCount >= 8) {
    strengths.push("Demonstrates active impact with strong action verb usage across bullet points.");
  }
  if (resumeWordCount >= 400 && resumeWordCount <= 800) {
    strengths.push("Optimal length (1-2 pages) containing solid detail without trailing fluff.");
  }
  
  // Fill default strengths if empty
  if (strengths.length === 0) {
    strengths.push("Clear baseline text formatting without scanning artifacts.");
  }

  // Weaknesses evaluation
  if (missingSkills.length > 0) {
    weaknesses.push(`Lacks exposure to target keywords: ${missingSkills.slice(0, 3).join(", ")}.`);
  }
  if (!hasEmail || !hasPhone) {
    weaknesses.push("Missing critical contact details, which may delay recruiter reach out.");
  }
  if (!hasLinkedIn && !hasGitHub) {
    weaknesses.push("Lacks reference URLs (LinkedIn or GitHub) to back up experience details.");
  }
  if (actionVerbCount < 5) {
    weaknesses.push("Relies on passive verb structures instead of clear result-oriented action verbs.");
  }
  if (resumeWordCount < 300) {
    weaknesses.push("Resume content is too brief; lacks detailed accomplishments and project scopes.");
  }

  // Fill default weaknesses if empty
  if (weaknesses.length === 0) {
    weaknesses.push("Could improve structural heading standardizations.");
  }

  // 6. Generate Suggestions
  const suggestions: AnalysisResult["suggestions"] = [];

  if (missingSkills.length > 0) {
    const topMissing = missingSkills.slice(0, 5);
    suggestions.push({
      type: "critical",
      section: "Keywords & Skills",
      message: `Incorporate key terms: ${topMissing.join(", ")}`,
      detail: `Your target job description emphasizes these skills, but they were not detected in your resume. Integrate them naturally within your project descriptions or work experience sections.`
    });
  }

  if (!hasEmail || !hasPhone) {
    suggestions.push({
      type: "critical",
      section: "Contact Info",
      message: "Add missing contact information",
      detail: `Ensure your ${[!hasEmail ? "email address" : "", !hasPhone ? "phone number" : ""].filter(Boolean).join(" and ")} are clearly visible at the top of your resume so recruiters can reach you.`
    });
  }

  if (!hasLinkedIn && !hasGitHub) {
    suggestions.push({
      type: "warning",
      section: "Online Presence",
      message: "Add LinkedIn or GitHub profile link",
      detail: "Adding links to your professional profiles increases your credibility. Tech resumes benefit immensely from a GitHub link, and all roles benefit from LinkedIn."
    });
  }

  if (actionVerbCount < 6) {
    suggestions.push({
      type: "warning",
      section: "Action Verbs",
      message: "Incorporate stronger action verbs",
      detail: `We found only ${actionVerbCount} strong action verbs. Start your experience bullet points with verbs like: ${ACTION_VERBS.slice(0, 5).join(", ")}, which make your achievements sound proactive and impactful.`
    });
  }

  // Length suggestions
  if (resumeWordCount < 200) {
    suggestions.push({
      type: "critical",
      section: "Resume Length",
      message: "Resume content is too short",
      detail: "Your resume appears to have very little content. Aim for at least 300-500 words to adequately describe your skills, projects, and work experience."
    });
  } else if (resumeWordCount > 1000) {
    suggestions.push({
      type: "warning",
      section: "Resume Length",
      message: "Resume is potentially too long",
      detail: `Your resume has around ${resumeWordCount} words. Try to keep it concise and focused (ideally 1 to 2 pages). Cut fluff, remove outdated experiences, and focus on relevant achievements.`
    });
  }

  const sections = ["experience", "education", "skills", "projects"];
  const missingSections = sections.filter(sec => !new RegExp(sec, 'i').test(resumeLower));
  if (missingSections.length > 0) {
    suggestions.push({
      type: "info",
      section: "Resume Structure",
      message: `Ensure standard headers are used`,
      detail: `Standard headings like ${missingSections.map(s => `'${s.charAt(0).toUpperCase() + s.slice(1)}'`).join(", ")} were not recognized. ATS systems scan for these key headers to parse your work history accurately.`
    });
  }

  // 7. Summary Generation
  let summary = "";
  if (overallScore >= 80) {
    summary = "Excellent! Your resume is highly optimized for this job description. With an ATS match score of " + overallScore + "%, your experience closely aligns with the requirements. Review the minor suggestions below to finalize your application.";
  } else if (overallScore >= 60) {
    summary = "Good effort, but there is room for improvement. Your match score of " + overallScore + "% indicates you have a solid foundation, but you are missing several key skills or formatting elements required for this role. Follow the suggestions to increase your match rate.";
  } else {
    summary = "Critical updates needed. Your match score of " + overallScore + "% is low. Your resume lacks many of the required keywords and structural components expected by recruiters for this job. We recommend restructuring your resume and integrating the missing skills listed below.";
  }

  return {
    score: overallScore,
    categories: {
      keywordMatch: keywordMatchScore,
      experienceRelevance: experienceRelevanceScore,
      formatting: formattingScore
    },
    matchedSkills,
    missingSkills,
    missingKeywords: missingSkills, // identical keywords array
    strengths,
    weaknesses,
    suggestions,
    summary
  };
}
