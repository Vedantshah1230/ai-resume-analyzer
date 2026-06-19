import { GoogleGenerativeAI } from "@google/generative-ai";
import { AnalysisResult } from "./analyzer";

/**
 * Perform a real AI analysis using Google Gemini
 */
export async function analyzeResumeWithGemini(
  resumeText: string,
  jobDescText: string,
  apiKey: string
): Promise<AnalysisResult> {
  if (!apiKey) {
    throw new Error("Gemini API key is required");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
You are an expert ATS (Applicant Tracking System) recruiter and resume optimization AI.
Analyze the following RESUME against the target JOB DESCRIPTION.

RESUME CONTENT:
---
${resumeText}
---

JOB DESCRIPTION CONTENT:
---
${jobDescText}
---

Please perform a thorough ATS analysis and return a structured JSON response matching this TypeScript schema:
interface AnalysisResult {
  score: number; // Overall ATS matching score from 0 to 100
  categories: {
    keywordMatch: number; // 0 to 100 based on matching skills & keywords
    experienceRelevance: number; // 0 to 100 based on job requirements and candidate history
    formatting: number; // 0 to 100 based on contact info, sections, links, and length
  };
  matchedSkills: string[]; // List of skills/technologies found in both resume and job description
  missingSkills: string[]; // Key skills/technologies from the job description NOT found in the resume
  missingKeywords: string[]; // Major keywords, technical terms, or qualifications from the job description missing in the resume
  strengths: string[]; // List of 3-5 specific strengths of the candidate's resume relative to this target job (e.g. "Solid cloud deployment experience using AWS", "Well-structured education section")
  weaknesses: string[]; // List of 3-5 specific weaknesses or missing areas in the candidate's resume relative to this target job (e.g. "Lacks React.js technical exposure", "No quantifiable metrics in the latest experience bullet points")
  suggestions: {
    type: "critical" | "warning" | "info"; // Severity level
    section: string; // E.g., "Skills", "Formatting", "Action Verbs", "Experience"
    message: string; // Short actionable instruction (e.g., "Add Docker to your skills section")
    detail: string; // Detailed context/rationale of why this helps and how to do it
  }[];
  summary: string; // A high-level professional summary of the analysis (2-3 sentences)
}

Ensure the analysis is highly detailed and specific. Avoid general advice: mention exact skills and phrases from the job description.
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) {
      throw new Error("Received empty response from Gemini API");
    }

    const parsedResult = JSON.parse(text) as AnalysisResult;
    
    // Ensure all fields exist and map correctly
    return {
      score: typeof parsedResult.score === "number" ? parsedResult.score : 50,
      categories: {
        keywordMatch: typeof parsedResult.categories?.keywordMatch === "number" ? parsedResult.categories.keywordMatch : 50,
        experienceRelevance: typeof parsedResult.categories?.experienceRelevance === "number" ? parsedResult.categories.experienceRelevance : 50,
        formatting: typeof parsedResult.categories?.formatting === "number" ? parsedResult.categories.formatting : 50,
      },
      matchedSkills: Array.isArray(parsedResult.matchedSkills) ? parsedResult.matchedSkills : [],
      missingSkills: Array.isArray(parsedResult.missingSkills) ? parsedResult.missingSkills : [],
      missingKeywords: Array.isArray(parsedResult.missingKeywords) ? parsedResult.missingKeywords : 
                       (Array.isArray(parsedResult.missingSkills) ? parsedResult.missingSkills : []),
      strengths: Array.isArray(parsedResult.strengths) ? parsedResult.strengths : [],
      weaknesses: Array.isArray(parsedResult.weaknesses) ? parsedResult.weaknesses : [],
      suggestions: Array.isArray(parsedResult.suggestions) ? parsedResult.suggestions : [],
      summary: parsedResult.summary || "Analysis completed.",
    };
  } catch (error) {
    console.error("Error in analyzeResumeWithGemini:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to run Gemini analysis");
  }
}
