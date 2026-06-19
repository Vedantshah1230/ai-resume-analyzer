"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  ArrowRight, 
  Sparkles, 
  Code, 
  Settings2, 
  RefreshCw, 
  Copy, 
  Check, 
  X, 
  FileCheck,
  TrendingUp,
  Layers,
  HeartHandshake
} from "lucide-react";
import { AnalysisResult } from "@/lib/analyzer";

export default function Home() {
  // Navigation & View State
  const [showWorkspace, setShowWorkspace] = useState(false);
  
  // Input States
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  
  // Interactive UI States
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  
  // Results States
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "skills" | "suggestions">("overview");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File Upload Handlers
  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError(null);
      } else {
        setError("Only PDF files are supported.");
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Only PDF files are supported.");
      }
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit and Analyze
  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a resume PDF file.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste a job description.");
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep(0);

    // Simulation steps for user loading experience
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1200);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", jobDescription);
      if (geminiApiKey.trim()) {
        formData.append("geminiApiKey", geminiApiKey.trim());
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      setResult(data);
      setActiveTab("overview");
      
      // Auto-scroll to results
      setTimeout(() => {
        document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  // Utilities
  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-emerald-400 stroke-emerald-400";
    if (score >= 50) return "text-amber-400 stroke-amber-400";
    return "text-rose-400 stroke-rose-400";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (score >= 50) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-rose-500/10 text-rose-400 border-rose-500/20";
  };

  const getSuggestionBadge = (type: "critical" | "warning" | "info") => {
    switch (type) {
      case "critical":
        return { label: "Critical Update", classes: "bg-rose-500/10 border-rose-500/30 text-rose-400", icon: AlertTriangle };
      case "warning":
        return { label: "Warning", classes: "bg-amber-500/10 border-amber-500/30 text-amber-400", icon: AlertTriangle };
      case "info":
        return { label: "Formatting Info", classes: "bg-sky-500/10 border-sky-500/30 text-sky-400", icon: Info };
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyKeyword = (keyword: string) => {
    navigator.clipboard.writeText(keyword);
    setCopiedKey(keyword);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const loadingStepsText = [
    "Uploading and extracting resume PDF text...",
    "Tokenizing job requirements & mapping credentials...",
    "Running keyword cross-match and structure validation...",
    "Polishing AI feedback and suggestions..."
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#030014] text-slate-100 flex flex-col justify-between">
      {/* Visual background glows */}
      <div className="glow-backdrop-1" />
      <div className="glow-backdrop-2" />

      {/* Header */}
      <header className="border-b border-white/5 bg-[#030014]/60 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowWorkspace(false)}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-violet-400 bg-clip-text text-transparent">
                ATS OPTIMIZER
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-semibold border border-violet-500/30 rounded-full text-violet-400 bg-violet-500/5">
                AI Powered
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 ${
                showSettings || geminiApiKey 
                  ? "border-violet-500/30 bg-violet-500/10 text-violet-400" 
                  : "border-white/10 hover:border-white/20 text-slate-400 hover:text-white"
              }`}
              title="Gemini API Credentials"
            >
              <Settings2 className="h-4 w-4" />
              <span className="text-xs font-semibold hidden md:inline">
                {geminiApiKey ? "API Configured" : "Gemini API Key"}
              </span>
            </button>
            
            {showWorkspace ? (
              <button 
                onClick={() => setShowWorkspace(false)}
                className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Back to Home
              </button>
            ) : (
              <button 
                onClick={() => setShowWorkspace(true)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-white text-black hover:bg-slate-200 transition-all duration-300 flex items-center gap-1.5 shadow-md shadow-white/5"
              >
                Analyze Now <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 z-10 flex flex-col justify-center">
        {/* Gemini settings panel */}
        {showSettings && (
          <div className="mb-8 p-5 glass-panel rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950/20 to-fuchsia-950/20 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-400" />
                  Configure Custom Gemini API Key
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                  By default, the analyzer uses the API key configured in `.env.local`. 
                  Provide a custom key here if you want to override it during this session.
                </p>
              </div>
              <button 
                onClick={() => setShowSettings(false)} 
                className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                placeholder="Enter AIzaSy... Gemini API Key"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm focus:outline-none focus:border-violet-500/50 transition-all font-mono placeholder:font-sans placeholder:text-slate-600"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 transition-all text-xs font-semibold text-white shadow-md shadow-violet-600/20 flex-1 sm:flex-none"
                >
                  Save Credentials
                </button>
                {geminiApiKey && (
                  <button
                    onClick={() => setGeminiApiKey("")}
                    className="px-4 py-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-all text-xs font-semibold"
                  >
                    Clear Key
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-500 flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Your API key is processed in memory and never stored.
            </p>
          </div>
        )}

        {/* Dynamic landing or workspace view */}
        {!showWorkspace ? (
          /* Landing Page View */
          <div className="space-y-16 py-6 md:py-12 animate-in fade-in zoom-in-95 duration-500">
            {/* Hero */}
            <div className="text-center max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/5 text-violet-400 text-xs font-semibold mb-2 tracking-wide animate-pulse">
                <Sparkles className="h-3 w-3" /> Optimize for Human & Robot Recruiters
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
                Beat the Resume Bots. <br />
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                  Land Your Dream Interview.
                </span>
              </h1>
              <p className="text-base sm:text-xl text-slate-400 font-light max-w-2xl mx-auto leading-relaxed">
                Unlock instant ATS checks, match critical keywords, evaluate strengths and weaknesses, and optimize bullet points in real-time. Powered by Google Gemini.
              </p>
              
              <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => setShowWorkspace(true)}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-xl shadow-violet-600/25 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02]"
                >
                  Enter ATS Workspace <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#features"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold border border-white/10 hover:border-white/20 text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 transition-all duration-300 flex items-center justify-center"
                >
                  Explore Capabilities
                </a>
              </div>
            </div>

            {/* Features layout */}
            <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
              <div className="p-6 glass-panel rounded-2xl space-y-4 hover:border-violet-500/20 transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Score & Breakdown</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Predicts your ATS matching rating instantly using our detailed metrics structure checking formatting, key terms, and verb usage.
                </p>
              </div>

              <div className="p-6 glass-panel rounded-2xl space-y-4 hover:border-fuchsia-500/20 transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-fuchsia-600/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
                  <Layers className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Missing Keywords</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Extracts core technical skills and qualifications directly from target descriptions, helping you identify what keywords to incorporate.
                </p>
              </div>

              <div className="p-6 glass-panel rounded-2xl space-y-4 hover:border-pink-500/20 transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-pink-600/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Strengths & Suggestions</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Analyzes your formatting and experience to highlight your strengths, flags weaknesses, and generates detailed bullet revisions.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Workspace/Dashboard View */
          <div className="space-y-10 animate-in fade-in duration-300">
            {/* Input cards: split grid layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Side: Upload Resume */}
              <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-6 flex flex-col justify-between">
                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-violet-400" />
                    1. Upload Resume PDF
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Upload your current resume in text-selectable PDF format.
                  </p>
                </div>

                {/* Drag zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={!file ? triggerFileSelect : undefined}
                  className={`mt-4 border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
                    dragActive 
                      ? "border-violet-500 bg-violet-500/5" 
                      : file 
                        ? "border-emerald-500/30 bg-emerald-500/5 cursor-default" 
                        : "border-white/10 bg-black/20 hover:bg-black/30 hover:border-white/20"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {file ? (
                    <div className="space-y-4 w-full">
                      <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <FileCheck className="h-7 w-7" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-slate-200 truncate max-w-xs mx-auto">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {(file.size / 1024).toFixed(1)} KB • PDF Document
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearFile();
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 text-xs font-semibold transition-all inline-flex items-center gap-1.5"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="mx-auto h-12 w-12 rounded-xl bg-violet-600/10 border border-violet-500/10 flex items-center justify-center text-violet-400">
                        <UploadCloud className="h-6 w-6" />
                      </div>
                      <div className="space-y-1 text-slate-300">
                        <p className="text-sm font-semibold">
                          Drag and drop your PDF here, or <span className="text-violet-400 hover:text-violet-300 underline">browse</span>
                        </p>
                        <p className="text-xs text-slate-500">
                          Supports text-based PDF resumes up to 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Engine status indicator */}
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-full bg-violet-400"></span>
                    Gemini AI engine active
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setShowSettings(!showSettings)} 
                    className="text-violet-400 hover:underline"
                  >
                    Adjust engine settings
                  </button>
                </div>
              </div>

              {/* Right Side: Paste Job Description */}
              <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-6 flex flex-col justify-between">
                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <Code className="h-5 w-5 text-violet-400" />
                    2. Target Job Description
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Paste the complete job description text of your target position.
                  </p>
                </div>

                <div className="mt-4 relative">
                  <textarea
                    placeholder="Paste job title, responsibilities, technical stack, qualifications, and requirements here..."
                    rows={8}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-black/20 text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all placeholder:text-slate-600 resize-none"
                  />
                  {jobDescription && (
                    <button
                      onClick={() => setJobDescription("")}
                      className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 p-1 bg-black/30 rounded-lg hover:bg-black/50 transition-all"
                      title="Clear text"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
                  <span>Character count: {jobDescription.length}</span>
                  {jobDescription && (
                    <button 
                      onClick={() => setJobDescription(jobDescription + "\n\nRequirements:\n- React\n- TypeScript\n- Next.js\n- Node.js\n- AWS\n- SQL")} 
                      className="text-slate-400 hover:text-white"
                    >
                      + Insert Mock Requirements
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Error box */}
            {error && (
              <div className="p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-sm flex items-start gap-3 animate-in fade-in duration-200">
                <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Analysis Input Error</p>
                  <p className="text-xs text-rose-300/80 mt-0.5 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {/* CTA action button */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading || !file || !jobDescription}
                className={`w-full sm:w-auto px-12 py-4.5 rounded-2xl font-bold transition-all duration-300 text-sm flex items-center justify-center gap-2 mx-auto ${
                  loading 
                    ? "bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700/50" 
                    : file && jobDescription
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-xl shadow-violet-600/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      : "bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-violet-400" />
                    <span>Analyzing Application...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-violet-200" />
                    <span>Run ATS Check & Optimize</span>
                  </>
                )}
              </button>
              
              {/* Spinner loader state */}
              {loading && (
                <div className="mt-6 max-w-md mx-auto space-y-2 animate-pulse">
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500" 
                      style={{ width: `${(loadingStep + 1) * 25}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    {loadingStepsText[loadingStep]}
                  </p>
                </div>
              )}
            </div>

            {/* Results Section */}
            {result && !loading && (
              <div id="results-section" className="space-y-8 pt-6 border-t border-white/5 scroll-mt-24 animate-in fade-in slide-in-from-bottom-8 duration-500">
                {/* Result header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-white">Analysis Reports Dashboard</h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Check your scores, missing criteria tags, and inline suggestions below.
                    </p>
                  </div>
                  
                  {/* Tab links switcher */}
                  <div className="flex bg-black/30 border border-white/5 rounded-xl p-1 gap-1 w-full md:w-auto">
                    {(["overview", "skills", "suggestions"] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 md:flex-none px-4.5 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                          activeTab === tab 
                            ? "bg-violet-600 text-white shadow-md" 
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        {tab === "skills" ? "Missing Keywords" : tab === "suggestions" ? "Suggestions" : "Overview"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab content 1: Overview */}
                {activeTab === "overview" && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Ring gauge card */}
                      <div className="p-6 sm:p-8 glass-panel rounded-3xl flex flex-col items-center justify-center text-center space-y-6 lg:col-span-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">ATS Score Rating</span>
                        
                        <div className="relative h-44 w-44 flex items-center justify-center">
                          {/* Radial circle track */}
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle 
                              cx="50" 
                              cy="50" 
                              r="45" 
                              className="stroke-slate-800" 
                              strokeWidth="8" 
                              fill="transparent" 
                            />
                            <circle 
                              cx="50" 
                              cy="50" 
                              r="45" 
                              className={`animate-dash ${getScoreColor(result.score)}`}
                              strokeWidth="8" 
                              fill="transparent" 
                              strokeDasharray="282.7"
                              strokeDashoffset={282.7 - (282.7 * result.score) / 100}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute text-center space-y-0.5">
                            <span className="text-5xl font-extrabold tracking-tight text-white">{result.score}</span>
                            <span className="text-slate-500 text-xs font-semibold block">/ 100</span>
                          </div>
                        </div>

                        <span className={`px-4 py-1 text-xs font-bold rounded-full border ${getScoreBgColor(result.score)}`}>
                          {result.score >= 75 ? "Highly Optimized" : result.score >= 50 ? "Partially Aligned" : "Critically Missing"}
                        </span>
                      </div>

                      {/* Breakdown and summary description */}
                      <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-6 lg:col-span-2 flex flex-col justify-between">
                        <div className="space-y-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Analysis Summary</span>
                          <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-light whitespace-pre-line">
                            {result.summary}
                          </p>
                        </div>

                        {/* Bar Breakdown Metrics */}
                        <div className="space-y-4 pt-4 border-t border-white/5">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Breakdown Scores</span>
                          
                          <div className="space-y-3">
                            {/* Item 1 */}
                            <div>
                              <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
                                <span className="text-slate-300">Keyword Overlap</span>
                                <span className={result.categories.keywordMatch >= 75 ? "text-emerald-400" : result.categories.keywordMatch >= 50 ? "text-amber-400" : "text-rose-400"}>
                                  {result.categories.keywordMatch}%
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full bg-violet-600 transition-all duration-1000" 
                                  style={{ width: `${result.categories.keywordMatch}%` }}
                                />
                              </div>
                            </div>

                            {/* Item 2 */}
                            <div>
                              <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
                                <span className="text-slate-300">Experience & Verbs Relevance</span>
                                <span className={result.categories.experienceRelevance >= 75 ? "text-emerald-400" : result.categories.experienceRelevance >= 50 ? "text-amber-400" : "text-rose-400"}>
                                  {result.categories.experienceRelevance}%
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full bg-fuchsia-600 transition-all duration-1000" 
                                  style={{ width: `${result.categories.experienceRelevance}%` }}
                                />
                              </div>
                            </div>

                            {/* Item 3 */}
                            <div>
                              <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
                                <span className="text-slate-300">Formatting & Structure</span>
                                <span className={result.categories.formatting >= 75 ? "text-emerald-400" : result.categories.formatting >= 50 ? "text-amber-400" : "text-rose-400"}>
                                  {result.categories.formatting}%
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full bg-pink-600 transition-all duration-1000" 
                                  style={{ width: `${result.categories.formatting}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Strengths & Weaknesses Split Card */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Strengths Card */}
                      <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-4 border-l-2 border-l-emerald-500/40">
                        <h3 className="font-extrabold text-lg text-emerald-400 flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                          Identified Strengths
                        </h3>
                        <ul className="space-y-3">
                          {result.strengths && result.strengths.map((str, idx) => (
                            <li key={idx} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-2 flex-shrink-0"></span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses Card */}
                      <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-4 border-l-2 border-l-rose-500/40">
                        <h3 className="font-extrabold text-lg text-rose-400 flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-rose-400 flex-shrink-0" />
                          Identified Weaknesses (Gaps)
                        </h3>
                        <ul className="space-y-3">
                          {result.weaknesses && result.weaknesses.map((weak, idx) => (
                            <li key={idx} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-400 mt-2 flex-shrink-0"></span>
                              <span>{weak}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab content 2: Missing Keywords */}
                {activeTab === "skills" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Missing Keywords */}
                    <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-6">
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-lg text-white flex items-center gap-2">
                          <span className="inline-block h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                          Missing Keywords ({result.missingKeywords?.length || 0})
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Click a keyword to copy it. Incorporate these into your skills list or project highlights.
                        </p>
                      </div>

                      {result.missingKeywords && result.missingKeywords.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {result.missingKeywords.map((skill, i) => (
                            <button
                              key={i}
                              onClick={() => copyKeyword(skill)}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/20 bg-rose-500/5 text-rose-300 hover:bg-rose-500/10 hover:border-rose-500/40 transition-all flex items-center gap-1.5 cursor-pointer"
                              title="Click to copy keyword"
                            >
                              {skill}
                              {copiedKey === skill ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3 opacity-40 hover:opacity-100" />
                              )}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10 border border-white/5 rounded-2xl bg-black/10">
                          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
                          <p className="text-sm font-semibold text-slate-200">No Missing Keywords detected!</p>
                          <p className="text-xs text-slate-500 mt-0.5">Your resume overlaps fully with the job requirements.</p>
                        </div>
                      )}
                    </div>

                    {/* Right: Matched Skills */}
                    <div className="p-6 sm:p-8 glass-panel rounded-3xl space-y-6">
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-lg text-white flex items-center gap-2">
                          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                          Matched Keywords Detected ({result.matchedSkills.length})
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          These keywords were successfully parsed and linked.
                        </p>
                      </div>

                      {result.matchedSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {result.matchedSkills.map((skill, i) => (
                            <div
                              key={i}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-emerald-500/20 bg-emerald-500/5 text-emerald-300 flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                              {skill}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10 border border-white/5 rounded-2xl bg-black/10 text-slate-400 text-sm">
                          No overlapping keywords parsed.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab content 3: Suggestions list */}
                {activeTab === "suggestions" && (
                  <div className="space-y-4">
                    <div className="space-y-1 mb-6">
                      <h3 className="font-extrabold text-lg text-white">Recommended Bullet Points & Revisions</h3>
                      <p className="text-xs text-slate-400">
                        Review the severity tags and expand options to optimize your copy templates.
                      </p>
                    </div>

                    {result.suggestions.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4">
                        {result.suggestions.map((sug, i) => {
                          const badge = getSuggestionBadge(sug.type);
                          const BadgeIcon = badge.icon;
                          
                          return (
                            <div 
                              key={i} 
                              className="p-5 sm:p-6 glass-panel rounded-2xl border border-white/5 bg-gradient-to-r hover:from-white/2 hover:to-white/5 transition-all duration-300 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${badge.classes} flex items-center gap-1`}>
                                    <BadgeIcon className="h-3 w-3" />
                                    {badge.label}
                                  </span>
                                  <span className="text-xs text-slate-400 font-semibold px-2 py-0.5 rounded-md bg-white/5 border border-white/5">
                                    {sug.section}
                                  </span>
                                </div>
                                <button
                                  onClick={() => copyToClipboard(`${sug.message}\n\nDetail:\n${sug.detail || ""}`, i)}
                                  className="text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-lg border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-400 hover:text-white transition-all flex items-center gap-1.5"
                                  title="Copy advice details to clipboard"
                                >
                                  {copiedIndex === i ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                                      <span className="text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" />
                                      <span>Copy Advice</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              <div className="space-y-1">
                                <h4 className="font-bold text-slate-200 text-sm sm:text-base">
                                  {sug.message}
                                </h4>
                                {sug.detail && (
                                  <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed whitespace-pre-wrap">
                                    {sug.detail}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-12 border border-white/5 rounded-3xl bg-black/10">
                        <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-2" />
                        <h4 className="font-bold text-slate-200">Perfect Resume Score!</h4>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                          Our algorithms did not find any issues. Your layout and tech stacks are fully synchronized.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#02000a] py-8 text-center text-xs text-slate-500 z-10 space-y-2 mt-12">
        <p className="font-light">
          © {new Date().getFullYear()} ATS Optimizer AI. Created with Next.js & Tailwind CSS.
        </p>
        <p className="text-[10px] text-slate-600 max-w-md mx-auto leading-relaxed px-4">
          Disclaimer: This optimizer uses rules and large language modeling approximations. Always perform manual reviews on your resumes before final submission.
        </p>
      </footer>
    </div>
  );
}
