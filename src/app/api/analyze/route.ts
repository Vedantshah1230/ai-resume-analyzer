import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { pathToFileURL } from "url";
import { PDFParse } from "pdf-parse";
import { analyzeResume } from "@/lib/analyzer";
import { analyzeResumeWithGemini } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File | null;
    const jobDescription = formData.get("jobDescription") as string | null;
    const geminiApiKey = formData.get("geminiApiKey") as string | null;

    if (!file) {
      return NextResponse.json({ error: "Resume PDF file is required." }, { status: 400 });
    }
    
    if (!jobDescription || jobDescription.trim().length === 0) {
      return NextResponse.json({ error: "Job description is required." }, { status: 400 });
    }

    // Convert file to ArrayBuffer then Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse the PDF
    let resumeText = "";
    try {
      const workerPath = path.join(process.cwd(), "node_modules", "pdfjs-dist", "legacy", "build", "pdf.worker.mjs");
      const workerUrl = pathToFileURL(workerPath).toString();
      PDFParse.setWorker(workerUrl);

      const parser = new PDFParse({ data: buffer });
      const pdfData = await parser.getText();
      resumeText = pdfData.text;
      await parser.destroy();
    } catch (pdfErr) {
      console.error("PDF parsing error:", pdfErr);
      return NextResponse.json({ 
        error: "Failed to parse PDF resume. Please ensure it is a valid, unencrypted PDF document." 
      }, { status: 422 });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json({ 
        error: "The uploaded PDF appears to be empty or contains only images/scans. Please upload a text-selectable PDF." 
      }, { status: 422 });
    }

    // Use Gemini if Key is provided, else fallback to Local
    const apiKey = geminiApiKey || process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

    if (apiKey && apiKey.trim().length > 0) {
      try {
        const aiResult = await analyzeResumeWithGemini(resumeText, jobDescription, apiKey);
        return NextResponse.json(aiResult);
      } catch (aiErr) {
        console.error("Gemini analysis failed, falling back to local heuristics:", aiErr);
        const localResult = analyzeResume(resumeText, jobDescription);
        localResult.summary = "Notice: Gemini AI analysis failed (" + (aiErr instanceof Error ? aiErr.message : "API Error") + "). Showing local keyword matching results as a fallback. \n\n" + localResult.summary;
        return NextResponse.json(localResult);
      }
    } else {
      const localResult = analyzeResume(resumeText, jobDescription);
      return NextResponse.json(localResult);
    }
  } catch (error) {
    console.error("Analyze API route error:", error);
    return NextResponse.json({ 
      error: "An unexpected error occurred during analysis: " + (error instanceof Error ? error.message : String(error)) 
    }, { status: 500 });
  }
}
export const dynamic = "force-dynamic";
export const maxDuration = 60; // Allow sufficient time for LLM parsing
