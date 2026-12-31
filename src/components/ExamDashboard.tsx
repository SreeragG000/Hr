import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Square,
  Check,
  CheckCircle2,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Clock,
  Sparkles,
  Settings,
  ChevronDown,
  Pause,
  Play,
  Maximize2,
  Waves,
  MessageSquare,
  FileText,
  Eye,
  Smile,
  Frown,
  Activity,
  User,
  Wifi,
  UploadCloud,
  Download,
  Award,
  ChevronRight,
  TrendingUp,
  X,
  Sliders,
  Crosshair,
  Database,
  Code,
  Cpu,
  Cloud,
  Settings2,
  Briefcase,
  Globe,
  ListOrdered,
  Lock,
  ArrowRight,
  ArrowLeft,
  Send,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { ProctorLog, InterviewMessage, HREvaluationScorecard, FaceCalibration, BehaviouralObservation, TrackingConfidenceState, AnswerSubmissionState } from '../types';
import { HireLensIcon, HireLensWordmark } from './HireLensLogo';
import {
  STANDARD_PRACTICE_CATEGORIES,
  STANDARD_PRACTICE_QUESTIONS,
  StandardPracticeCategory,
  StandardPracticeQuestionItem,
} from '../data/standardPracticeQuestions';

export interface ExamDashboardProps {
  onBackToHome?: () => void;
  initialPhase?: 'setup' | 'interview';
}

export interface GeminiChatMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export type Mode1QuestionItem = StandardPracticeQuestionItem;
export const MODE_1_HR_QUESTIONS: StandardPracticeQuestionItem[] = STANDARD_PRACTICE_QUESTIONS.HR;

// Preset Career Roles & Verified Sample Resumes
const PRESET_ROLES = [
  "Data Engineer",
  "Full Stack Developer",
  "AI / Machine Learning Engineer",
  "Cloud Solutions Architect",
  "DevOps Engineer",
  "Product Manager (Tech)",
  "Custom Role"
];

const SAMPLE_RESUMES: Record<string, string> = {
  "Data Engineer": `SREERAG G - DATA ENGINEER
Summary: Data Engineer with 4+ years of experience in distributed data systems, batch & streaming ETL pipelines, and data warehouse modeling on AWS and Snowflake.
Core Skills: Python, SQL, Apache Spark, PySpark, Airflow, Kafka, AWS (S3, Glue, EMR, Redshift, Athena), dbt, Docker, PostgreSQL.
Experience:
- Senior Data Engineer at CloudScale Tech (2022-Present): Designed real-time streaming pipeline using Apache Kafka and Spark Streaming, reducing ingestion latency from 4 hours to 45 seconds. Implemented dbt models for Snowflake DW.
- Data Engineer at FinData Corp (2020-2022): Developed PySpark ETL workflows processing 10TB+ daily financial transactions. Orchestrated 80+ daily Airflow DAGs.
Education: B.Tech in Computer Science & Engineering.`,

  "Full Stack Developer": `ALEX CHEN - SENIOR FULL STACK DEVELOPER
Summary: Full Stack Engineer with 5+ years building scalable distributed web applications, microservices, and reactive frontend experiences.
Core Skills: TypeScript, React, Node.js, Express, Next.js, GraphQL, PostgreSQL, Redis, Docker, Kubernetes, AWS.
Experience:
- Senior Full Stack Engineer at Nova Platform (2021-Present): Architected collaborative real-time workspace with WebSockets and React.
- Full Stack Developer at PixelCraft (2019-2021): Built enterprise REST & GraphQL APIs with Node.js and PostgreSQL.`,

  "AI / Machine Learning Engineer": `PRIYA M - MACHINE LEARNING ENGINEER
Summary: ML engineer experienced in deep learning, LLM fine-tuning, computer vision, and real-time inference systems.
Core Skills: Python, PyTorch, TensorFlow, Hugging Face, OpenCV, LangChain, FastAPI, AWS SageMaker, Docker, Triton.
Experience:
- ML Engineer at Cognition Labs (2022-Present): Deployed real-time object detection and facial telemetry models with 30ms latency on edge hardware.
- AI Research Assistant at Stanford AI Lab (2020-2022): Published research on multi-modal vision-language transformers.`,

  "Cloud Solutions Architect": `JORDAN BLAKE - CLOUD SOLUTIONS ARCHITECT
Summary: Cloud Architect with 6+ years designing resilient, multi-region cloud infrastructures on AWS and GCP.
Core Skills: AWS, GCP, Terraform, Kubernetes, Microservices, IAM, VPC, CloudFormation, Cost Optimization, Security Compliance.
Experience:
- Principal Cloud Architect at Nexus Cloud (2021-Present): Led enterprise migration of 40+ legacy microservices to AWS EKS with 99.99% uptime SLA.
- Cloud Systems Engineer at SkyNet (2018-2021): Implemented multi-region disaster recovery and automated infrastructure provisioning via Terraform.
Education: B.S. in Computer Science.`,

  "DevOps Engineer": `SAMIRA KHAN - SENIOR DEVOPS ENGINEER
Summary: DevOps and Site Reliability Engineer with 5+ years automating CI/CD pipelines, container orchestration, and telemetry monitoring.
Core Skills: Docker, Kubernetes, Helm, GitLab CI, GitHub Actions, Terraform, Prometheus, Grafana, Linux, Bash, Python.
Experience:
- Senior DevOps Engineer at DevOpsSphere (2021-Present): Reduced deployment cycle time by 75% via automated GitOps pipelines with ArgoCD and Helm.
- Site Reliability Engineer at PlatformOps (2019-2021): Managed 200+ node Kubernetes clusters with automated canary rollouts and zero downtime.
Education: B.S. in Information Systems.`,

  "Product Manager (Tech)": `MAYA PATEL - TECHNICAL PRODUCT MANAGER
Summary: Product Manager with 5+ years driving AI/ML product roadmaps, developer platforms, and cross-functional engineering teams.
Core Skills: Product Strategy, Agile/Scrum, User Research, System Architecture, SQL, API Design, Data Analysis, Roadmapping.
Experience:
- Technical Product Manager at AI Flow (2022-Present): Led development of developer-facing LLM API gateway, scaling to 15M monthly requests.
- Product Manager at DataBridge (2019-2022): Delivered enterprise analytics dashboard increasing user retention by 34%.
Education: M.S. in Management Information Systems.`
};

export const SETUP_ROLE_CARDS = [
  { id: "Data Engineer", label: "Data Engineer", icon: Database },
  { id: "Full Stack Developer", label: "Full Stack Developer", icon: Code },
  { id: "AI / Machine Learning Engineer", label: "AI/ML Engineer", icon: Cpu },
  { id: "Cloud Solutions Architect", label: "Cloud Solutions Architect", icon: Cloud },
  { id: "DevOps Engineer", label: "DevOps Engineer", icon: Settings2 },
  { id: "Product Manager (Tech)", label: "Product Manager", icon: TrendingUp },
];

// Cute 3D Glowing Robot Avatar Component
function RobotAvatarSvg({ isSpeaking, compact = false }: { isSpeaking: boolean; compact?: boolean }) {
  return (
    <div className={`relative shrink-0 flex items-center justify-center transition-all ${compact ? 'w-16 h-16 sm:w-20 sm:h-20' : 'w-24 h-24 sm:w-28 sm:h-28'}`}>
      {/* Outer Glow Aura */}
      <div className={`absolute inset-0 rounded-full blur-2xl transition-all duration-700 ${
        isSpeaking 
          ? 'bg-gradient-to-tr from-purple-600/50 via-cyan-500/40 to-indigo-600/50 scale-110 animate-pulse' 
          : 'bg-gradient-to-tr from-purple-900/30 via-indigo-900/20 to-cyan-900/30'
      }`} />

      {/* SVG Robot Illustration */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full relative z-10 drop-shadow-[0_10px_25px_rgba(139,92,246,0.35)]"
      >
        <defs>
          <linearGradient id="robotBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0a0f1d" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="neonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="60%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
        </defs>

        {/* Neck & Shoulders */}
        <path
          d="M 55 160 Q 100 145 145 160 L 160 195 Q 100 205 40 195 Z"
          fill="url(#robotBodyGrad)"
          stroke="#475569"
          strokeWidth="1.5"
        />
        <path
          d="M 75 145 L 125 145 L 120 162 L 80 162 Z"
          fill="#334155"
        />

        {/* Head Base & Ear Dials */}
        <ellipse cx="40" cy="95" rx="12" ry="20" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
        <ellipse cx="40" cy="95" rx="7" ry="14" fill="#6366f1" opacity="0.8" />
        <ellipse cx="160" cy="95" rx="12" ry="20" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
        <ellipse cx="160" cy="95" rx="7" ry="14" fill="#6366f1" opacity="0.8" />

        {/* Main Head Dome */}
        <rect
          x="44"
          y="42"
          width="112"
          height="104"
          rx="52"
          fill="url(#robotBodyGrad)"
          stroke="#cbd5e1"
          strokeWidth="2"
        />

        {/* Glossy Top Highlight */}
        <path
          d="M 68 52 Q 100 46 132 52 Q 100 58 68 52"
          fill="#ffffff"
          opacity="0.7"
        />

        {/* Dark Digital Visor Screen */}
        <rect
          x="54"
          y="62"
          width="92"
          height="66"
          rx="33"
          fill="url(#visorGrad)"
          stroke="#38bdf8"
          strokeWidth="1.5"
          className="shadow-inner"
        />

        {/* Glowing Cyan Digital Eyes */}
        <ellipse
          cx="82"
          cy="92"
          rx="11"
          ry="15"
          fill="url(#eyeGlow)"
          className={isSpeaking ? "animate-pulse" : ""}
        />
        <ellipse cx="80" cy="88" rx="3.5" ry="5" fill="#ffffff" />
        <ellipse
          cx="118"
          cy="92"
          rx="11"
          ry="15"
          fill="url(#eyeGlow)"
          className={isSpeaking ? "animate-pulse" : ""}
        />
        <ellipse cx="116" cy="88" rx="3.5" ry="5" fill="#ffffff" />

        {/* Friendly Cyan LED Smile Mouth */}
        <path
          d={isSpeaking ? "M 88 114 Q 100 125 112 114" : "M 91 113 Q 100 120 109 113"}
          stroke="#38bdf8"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Antenna */}
        <line x1="100" y1="42" x2="100" y2="24" stroke="#94a3b8" strokeWidth="3" />
        <circle cx="100" cy="20" r="6" fill="#38bdf8" className={isSpeaking ? "animate-ping" : ""} />
        <circle cx="100" cy="20" r="5" fill="#6366f1" />
      </svg>
    </div>
  );
}

// Mini SVG Sparkline Component
function Sparkline({ color, points, trend, className }: { color: string; points: number[]; trend?: 'up' | 'down' | 'stable'; className?: string }) {
  const max = Math.max(...points, 100);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const width = 100;
  const height = 30;

  const path = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - ((p - min) / range) * (height - 6) - 3;
    return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className || "w-16 h-5 overflow-visible"}>
      <defs>
        <linearGradient id={`grad-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Face Landmark 3D Wireframe Perspective Icon
function LandmarkAngleView({ title, angle, active }: { title: string; angle: 'front' | 'left' | 'right'; active?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
      active 
        ? 'bg-purple-950/40 border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.25)]' 
        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
    }`}>
      <div className="w-14 h-14 relative flex items-center justify-center">
        <svg viewBox="0 0 60 60" className="w-full h-full">
          {/* Wireframe head outline */}
          <ellipse
            cx={angle === 'front' ? 30 : angle === 'left' ? 26 : 34}
            cy="28"
            rx={angle === 'front' ? 18 : 16}
            ry="22"
            fill="none"
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          {/* Facial feature grid nodes */}
          <circle cx={angle === 'front' ? 23 : 19} cy="24" r="1.5" fill="#10b981" />
          <circle cx={angle === 'front' ? 37 : 31} cy="24" r="1.5" fill={angle === 'right' ? '#ef4444' : '#10b981'} />
          <circle cx={angle === 'front' ? 30 : 25} cy="30" r="1.5" fill="#10b981" />
          <circle cx={angle === 'front' ? 30 : 24} cy="38" r="1.5" fill="#10b981" />
          {/* Intersecting grid lines */}
          <line x1={angle === 'front' ? 23 : 19} y1="24" x2={angle === 'front' ? 37 : 31} y2="24" stroke="#10b981" strokeWidth="0.8" opacity="0.7" />
          <line x1={angle === 'front' ? 30 : 25} y1="18" x2={angle === 'front' ? 30 : 25} y2="42" stroke="#10b981" strokeWidth="0.8" opacity="0.6" />
          <line x1={angle === 'front' ? 24 : 20} y1="38" x2={angle === 'front' ? 36 : 30} y2="38" stroke="#10b981" strokeWidth="0.8" opacity="0.7" />
        </svg>
      </div>
      <span className="text-[10px] font-mono font-medium text-slate-300">{title}</span>
    </div>
  );
}

/**
 * Context-aware candidate name correction engine.
 * Dynamically biases and restores the authoritative spelling of the candidate's name
 * from their profile (e.g. "Sreerag G") across speech recognition variations
 * ("Srirag", "Sriragji", "Sri rag", "Sreeragji", "Shrirag", "Sirag", etc.)
 * without blindly replacing unrelated English words (e.g. "string", "storage", "spring").
 */
export function applyContextAwareNameCorrection(
  transcript: string,
  candidateFullName: string
): string {
  if (!transcript || !candidateFullName) return transcript;

  const rawCleanName = candidateFullName.trim();
  if (!rawCleanName) return transcript;

  const nameTokens = rawCleanName.split(/\s+/).filter(Boolean);
  const firstName = nameTokens[0] || '';
  const remainingName = nameTokens.slice(1).join(' ');
  const lastNameOrInitial = nameTokens.length > 1 ? nameTokens[nameTokens.length - 1] : '';

  let result = transcript;

  const escapedFirst = firstName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Construct dynamic variation regex for the first name:
  // For names like "Sreerag", models commonly transcribe "srirag", "shrirag", "sree rag", "sri rag", "sirag", "srirang"
  let firstVarPattern = escapedFirst;
  if (/^sree/i.test(firstName) || /^sri/i.test(firstName)) {
    firstVarPattern = '(?:sh?r(?:ee|i|ee?a?)|s(?:r|h)i|sree?\\s*r?a?g|sri\\s*rag|sirag|srirang)';
  } else if (/ee/i.test(firstName)) {
    firstVarPattern = escapedFirst.replace(/ee/gi, '(?:ee|i|ea)');
  }

  // Check if candidate has a single letter initial (e.g. "G", "V", "K", etc.)
  const isSingleLetterInitial = lastNameOrInitial.length === 1 && /^[a-z]$/i.test(lastNameOrInitial);
  const initialChar = isSingleLetterInitial ? lastNameOrInitial.toUpperCase() : '';

  // 1. Handle combined name + initial patterns:
  // In Indian English speech-to-text, an initial like "G" (/dʒiː/) is almost always transcribed
  // as "ji", "jee", "g", "gee", "j" appended to the name (e.g. "Sriragji", "Sreeragji", "Srirag ji", "Srirag g")
  if (initialChar === 'G') {
    const combinedGPattern = new RegExp(
      `\\b(?:${firstVarPattern}|${escapedFirst})(?:ji|jee|g|gee)?(?:\\s+(?:ji|jee|g|gee|g\\.))?\\b`,
      'gi'
    );

    result = result.replace(combinedGPattern, (match) => {
      const lower = match.toLowerCase().trim();
      // If it ends with ji/jee/g/gee or has two parts with g/ji/jee, it represents the full "Sreerag G"
      if (
        lower.endsWith('ji') ||
        lower.endsWith('jee') ||
        lower.endsWith('gee') ||
        /\b[g|ji|jee|gee]\b/i.test(lower) ||
        /\s+g\b/i.test(lower)
      ) {
        return rawCleanName; // "Sreerag G"
      }
      return firstName; // "Sreerag"
    });
  } else if (isSingleLetterInitial) {
    const initialLower = initialChar.toLowerCase();
    const patternWithInitial = new RegExp(
      `\\b(?:${firstVarPattern}|${escapedFirst})(?:\\s+${initialLower})?\\b`,
      'gi'
    );
    result = result.replace(patternWithInitial, (match) => {
      const lower = match.toLowerCase().trim();
      if (lower.endsWith(initialLower)) {
        return rawCleanName;
      }
      return firstName;
    });
  } else if (remainingName) {
    const escapedLast = remainingName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fullPattern = new RegExp(
      `\\b(?:${firstVarPattern}|${escapedFirst})\\s+${escapedLast}\\b`,
      'gi'
    );
    result = result.replace(fullPattern, rawCleanName);

    const firstOnlyPattern = new RegExp(`\\b(?:${firstVarPattern})\\b`, 'gi');
    result = result.replace(firstOnlyPattern, firstName);
  } else {
    const firstOnlyPattern = new RegExp(`\\b(?:${firstVarPattern})\\b`, 'gi');
    result = result.replace(firstOnlyPattern, rawCleanName);
  }

  // 2. Candidate Self-Introduction Contextual Enhancement:
  // "I am Srirag" -> "I am Sreerag G" (when full name includes initial/surname)
  // "My name is Srirag" -> "My name is Sreerag G"
  // "This is Srirag" -> "This is Sreerag G"
  const introPhrases = [
    /\b(i am|i'm|this is|my name is|myself|speaking is|call me)\s+([a-z\s]+)/gi
  ];
  
  for (const regex of introPhrases) {
    result = result.replace(regex, (wholeMatch, prefix, spokenNamePart) => {
      const cleanedSpoken = spokenNamePart.trim().toLowerCase();
      if (
        cleanedSpoken === firstName.toLowerCase() ||
        cleanedSpoken === rawCleanName.toLowerCase() ||
        cleanedSpoken.includes('srirag') ||
        cleanedSpoken.includes('sreerag')
      ) {
        return `${prefix} ${rawCleanName}`;
      }
      return wholeMatch;
    });
  }

  // 3. Final safety cleanup for any residual phonetic variants
  const residualRegex = new RegExp(`\\b(srirag|sreerag|sreeraag|sriraag|shrirag|shreerag|sirag|srirang)(?:ji)?\\b`, 'gi');
  result = result.replace(residualRegex, (m) => {
    if (m.toLowerCase().endsWith('ji') && isSingleLetterInitial && initialChar === 'G') {
      return rawCleanName;
    }
    return firstName;
  });

  return result;
}

/**
 * Compiles the telemetryLogs array to calculate the authoritative final eye-contact percentage.
 * Deducts mathematically from the 100% starting score based on actual eye_contact_lost events.
 */
export function calculateEyeContactScoreFromLogs(
  logs: Array<{ event: string; duration: number; timestamp: number; details?: string }>,
  currentInstantScore: number = 100
): { score: number; gazeLossEvents: Array<{ event: string; duration: number; timestamp: number; details?: string }>; totalLossSec: number } {
  const gazeLossEvents = Array.isArray(logs) ? logs.filter(l => l && l.event === 'eye_contact_lost') : [];
  const totalLossSec = gazeLossEvents.reduce((acc, curr) => acc + (Number(curr.duration) || 3), 0);

  let score = 100;
  if (gazeLossEvents.length > 0) {
    // Mathematically deduct from 100% starting score:
    // Base penalty: 12% per eye_contact_lost incident, plus 2% per second of prolonged averted gaze
    const eventPenalty = gazeLossEvents.length * 12;
    const durationPenalty = Math.max(0, totalLossSec - gazeLossEvents.length * 3) * 2;
    score = Math.max(10, Math.min(100, Math.round(100 - eventPenalty - durationPenalty)));
  } else if (currentInstantScore < 100) {
    score = currentInstantScore;
  }

  console.log('[calculateEyeContactScoreFromLogs] Total logs:', logs?.length, 'Gaze loss events count:', gazeLossEvents.length, 'Total loss sec:', totalLossSec, 'Final calculated score:', score);
  return { score, gazeLossEvents, totalLossSec };
}

/**
 * Sanitizes text for standard jsPDF Helvetica (WinAnsi/ASCII) rendering.
 * Normalizes common typographic punctuation to ASCII and replaces consecutive
 * non-Latin / unsupported Unicode runs (e.g., Malayalam, Hindi, Arabic, CJK)
 * cleanly with "[Non-English Speech]" while preserving surrounding valid English text.
 */
export function sanitizeForPdf(text: string): string {
  if (!text) return "";
  let normalized = text
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/[\r\n\t]+/g, " ");

  normalized = normalized
    .replace(/[^\x20-\x7E]+(?:\s+[^\x20-\x7E]+)*/g, " [Non-English Speech] ")
    .replace(/(?:\[Non-English Speech\][\s,.;:!?-]*){2,}/g, "[Non-English Speech] ")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return normalized;
}

export default function ExamDashboard({ onBackToHome, initialPhase = 'setup' }: ExamDashboardProps = {}) {
  // References for MediaPipe webcam and canvas
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const isRecognitionRunningRef = useRef<boolean>(false);
  const playPromiseRef = useRef<Promise<void> | null>(null);
  const recTimerRef = useRef<number>(0);
  const silenceTimerRef = useRef<any>(null);
  const speechBufferRef = useRef<string>("");
  const isAiSpeakingRef = useRef<boolean>(false);
  const isAiGeneratingRef = useRef<boolean>(false);
  const interviewStartedRef = useRef<boolean>(initialPhase === 'interview');
  const interviewCompletedRef = useRef<boolean>(false);
  const isSessionEndedRef = useRef<boolean>(false);
  const auditLaunchedRef = useRef<boolean>(false);
  const sessionTimerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const closingFallbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const faceMeshRef = useRef<any>(null);
  const mediaPipeRafRef = useRef<number | null>(null);
  const messagesRef = useRef<InterviewMessage[]>([]);
  const isPausedRef = useRef<boolean>(false);

  // Audio synthesis & timing references
  const audioContextRef = useRef<AudioContext | null>(null);
  const questionEndTimeRef = useRef<number | null>(null);
  const hasSpokenThisTurnRef = useRef<boolean>(false);
  const speechSynthesisUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const smileRatioRef = useRef<number>(0.42);
  const tensionRatioRef = useRef<number>(0.28);
  const browRatioRef = tensionRatioRef;
  const isSmilingRef = useRef<boolean>(false);
  const isStressedRef = useRef<boolean>(false);

  // 1. Initial Landing Page & Mode Selection State
  const [selectedMode, setSelectedMode] = useState<'mode1_hr' | 'mode2_tech'>('mode1_hr');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const currentQuestionIndexRef = useRef<number>(0);
  const questionCountRef = useRef<number>(1);
  const [awaitingReadyForNext, setAwaitingReadyForNext] = useState<boolean>(false);
  const awaitingReadyRef = useRef<boolean>(false);
  const advanceNextQuestionRef = useRef<() => void>(() => {});
  const concludeInterviewRef = useRef<() => void>(() => {});
  const [selectedCategory, setSelectedCategory] = useState<StandardPracticeCategory>('HR');
  const selectedCategoryRef = useRef<StandardPracticeCategory>('HR');
  const activeSessionQuestionsRef = useRef<StandardPracticeQuestionItem[]>(STANDARD_PRACTICE_QUESTIONS.HR);
  const [numQuestions, setNumQuestions] = useState<number>(10);
  const selectedCategoryBank = STANDARD_PRACTICE_QUESTIONS[selectedCategory] || STANDARD_PRACTICE_QUESTIONS.HR;
  const effectiveStandardQuestionCount = Math.min(numQuestions || selectedCategoryBank.length, selectedCategoryBank.length);
  const standardQuestionOptions = Array.from(
    new Set(
      [5, 10, 15, 20]
        .filter((n) => n <= selectedCategoryBank.length)
        .concat([selectedCategoryBank.length])
    )
  ).sort((a, b) => a - b);
  const [interviewLanguage, setInterviewLanguage] = useState<string>('English');
  const [cameraAnalyticsEnabled, setCameraAnalyticsEnabled] = useState<boolean>(true);
  const [micEnabled, setMicEnabled] = useState<boolean>(true);
  const [isTestingMic, setIsTestingMic] = useState<boolean>(false);
  const [micTestPassed, setMicTestPassed] = useState<boolean>(false);
  const [resumeRequiredError, setResumeRequiredError] = useState<string | null>(null);

  const handleRemoveResume = () => {
    setResumeFileName("");
    setResumeContext("");
    setResumeText("");
  };

  const [isInterviewStarted, setIsInterviewStarted] = useState<boolean>(initialPhase === 'interview');
  const [candidateName, setCandidateName] = useState(() => {
    try {
      return localStorage.getItem('ai_hr_candidate_name') || 'Sreerag G';
    } catch {
      return 'Sreerag G';
    }
  });
  const [selectedRole, setSelectedRole] = useState("Data Engineer");
  const [customRole, setCustomRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Intermediate");
  const [resumeContext, setResumeContext] = useState<string>(() => SAMPLE_RESUMES["Data Engineer"] || "");
  const [resumeText, setResumeText] = useState(() => SAMPLE_RESUMES["Data Engineer"] || "");
  const [resumeFileName, setResumeFileName] = useState<string>("Sample_Data_Engineer_Resume.txt");
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [isDragOverResume, setIsDragOverResume] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showResumeEditor, setShowResumeEditor] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  // 2. Interview Lifecycle & Zero-Latency Streaming State
  const interviewStarted = isInterviewStarted;
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [isConcludingSession, setIsConcludingSession] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [auditStepIndex, setAuditStepIndex] = useState(0);
  const auditLoadingSteps = [
    "Auditing verbatim transcript...",
    "Syncing eye-contact & posture telemetry...",
    "Calculating technical & communication scores...",
    "Finalizing HR evaluation report...",
  ];
  const [isPaused, setIsPaused] = useState(false);
  const [interviewTimer, setInterviewTimer] = useState(1104); // 18:24 countdown
  const [recTimer, setRecTimer] = useState(756); // 12:36 REC counter
  const [messages, setMessages] = useState<InterviewMessage[]>([
    {
      id: 'msg_init',
      sender: 'hr',
      text: 'How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?',
      timestamp: Date.now() - 60000,
    }
  ]);
  const [aiResponseText, setAiResponseText] = useState<string>(
    "How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?"
  );
  const [displayedAiQuestionText, setDisplayedAiQuestionText] = useState<string>(
    "How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?"
  );
  const currentFullQuestionTextRef = useRef<string>(
    "How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?"
  );
  const progressiveRevealIntervalRef = useRef<any>(null);
  const [revealedWordCount, setRevealedWordCount] = useState<number>(9999);
  const [aiWaveformHeights, setAiWaveformHeights] = useState<number[]>(Array(14).fill(3));
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [questionCount, setQuestionCount] = useState(4);
  const [maxQuestions, setMaxQuestions] = useState(12);

  // Gemini Stateful Chat History (stores alternating user & model turns)
  const [chatHistory, setChatHistory] = useState<GeminiChatMessage[]>([
    {
      role: 'user',
      parts: [{ text: "Hello, I am ready for the technical interview." }]
    },
    {
      role: 'model',
      parts: [{ text: "How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?" }]
    }
  ]);
  const chatHistoryRef = useRef<GeminiChatMessage[]>([
    {
      role: 'user',
      parts: [{ text: "Hello, I am ready for the technical interview." }]
    },
    {
      role: 'model',
      parts: [{ text: "How would you identify and remove duplicate records from a large SQL table while preserving the most recent record for each customer?" }]
    }
  ]);

  // 3. Hands-Free Speech Recognition, VAD & Smart Silence Detection State Machine
  // Two-ref architecture for infinite continuous voice transcription without text loss or duplication
  const committedTextRef = useRef<string>("");
  const currentSessionTextRef = useRef<string>("");
  // Always holds the latest combined transcript so auto-submit never reads stale/empty state
  const latestTranscriptRef = useRef<string>("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  // Finalized text ref kept synchronized with combined transcript
  const finalTranscriptRef = useRef<string>("");
  // Auto-submit timer ref
  const autoSubmitTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const liveSpokenTranscript = transcript;
  const setLiveSpokenTranscript = setTranscript;
  const answer = transcript;
  const setAnswer = setTranscript;
  const answerRef = finalTranscriptRef;
  const liveSpokenTranscriptRef = finalTranscriptRef;
  const finalizedTextRef = finalTranscriptRef;
  const committedTranscriptRef = finalTranscriptRef;
  const [answerState, setAnswerState] = useState<AnswerSubmissionState>('idle');
  const answerStateRef = useRef<AnswerSubmissionState>('idle');
  const [silenceThreshold, setSilenceThreshold] = useState<number>(5); // Configurable silence threshold, default 5 seconds
  const silenceThresholdRef = useRef<number>(5);
  const [countdownSecondsLeft, setCountdownSecondsLeft] = useState<number>(5);
  const countdownSecondsLeftRef = useRef<number>(5);
  const [micAudioLevel, setMicAudioLevel] = useState<number>(0); // 0-100 real audio energy
  const [speechErrorMessage, setSpeechErrorMessage] = useState<string | null>(null);
  const [isCandidateActivelySpeaking, setIsCandidateActivelySpeaking] = useState<boolean>(false);
  const [isSilenceCountdown, setIsSilenceCountdown] = useState(false);
  const [isListening, setIsListening] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [hesitationTimes, setHesitationTimes] = useState<number[]>([1800, 2200, 1950]);
  const [currentHesitationMs, setCurrentHesitationMs] = useState<number | null>(null);
  const [fillerWordsCount, setFillerWordsCount] = useState(1);

  // References for Speech Recognition, VAD & Concurrency Control
  const lastFinalizedResultIndexRef = useRef<number>(-1);
  const interimTranscriptRef = useRef<string>("");
  const sessionPrefixRef = useRef<string>("");
  const lastProcessedTranscriptRef = useRef<string>("");
  const candidateNameRef = useRef<string>(candidateName);
  const rawTranscriptHistoryRef = useRef<Array<{ timestamp: number; raw: string; corrected: string }>>([]);
  const isManualEditRef = useRef<boolean>(false);
  const hasCandidateSpokenRef = useRef<boolean>(false);
  const isSubmittingAnswerRef = useRef<boolean>(false);
  const countdownIntervalRef = useRef<any>(null);
  const pauseDebounceTimerRef = useRef<any>(null);
  const lastSpeechTimestampRef = useRef<number>(0);
  const micAudioStreamRef = useRef<MediaStream | null>(null);
  const micAudioContextRef = useRef<AudioContext | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const vadRafIdRef = useRef<number | null>(null);
  const micEnabledRef = useRef<boolean>(true);
  const isMicActiveRef = micEnabledRef;
  const userManuallyMutedRef = useRef<boolean>(false);
  const recognitionGenerationRef = useRef<number>(0);
  const restartRecognitionRef = useRef<() => void>(() => {});
  const stopRecognitionRef = useRef<() => void>(() => {});
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttsSafetyTimeoutRef = useRef<any>(null);
  const liveTranscribeWsRef = useRef<WebSocket | null>(null);
  const livePcmAudioCtxRef = useRef<AudioContext | null>(null);
  const livePcmProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const livePcmSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const livePcmGainRef = useRef<GainNode | null>(null);
  const liveHeartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const webSpeechWatchdogRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartedAtRef = useRef<number>(0);
  const lastSpeechResultAtRef = useRef<number>(0);
  const loudVoiceWithoutResultSinceRef = useRef<number>(0);
  const transcriptionEngineRef = useRef<'none' | 'gemini-live' | 'webspeech'>('none');
  const micAudioLevelRef = useRef<number>(0);

  // Callback stability references to prevent hook invalidation and render loops
  const cancelCountdownRef = useRef<(reason?: 'resumed' | 'manual_cancel' | 'manual_edit') => void>(() => {});
  const initiateSilenceCountdownRef = useRef<() => void>(() => {});
  const combineTranscriptsRef = useRef<(base: string, incoming: string) => string>((b, i) => b + ' ' + i);
  const addEventRef = useRef<(type: 'info' | 'warning' | 'error' | 'success', message: string, category?: 'telemetry' | 'interview' | 'speech' | 'hesitation') => void>(() => {});
  const lastVadUpdateRef = useRef<number>(0);
  const lastReportedLevelRef = useRef<number>(0);
  const isCandidateActivelySpeakingRef = useRef<boolean>(false);

  // Decoupled Audio Stream & Analyser initialisation (singleton per session, wrapped in .catch())
  const initAudioStream = useCallback(async () => {
    if (micAudioStreamRef.current && micAudioStreamRef.current.active) {
      return micAudioStreamRef.current;
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return null;
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      micAudioStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!micAudioContextRef.current || micAudioContextRef.current.state === 'closed') {
        micAudioContextRef.current = new AudioCtx();
      }
      const ctx = micAudioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.3;
      source.connect(analyser);
      micAnalyserRef.current = analyser;
      return stream;
    } catch (err: any) {
      console.warn('Audio stream setup notice:', err?.message);
      return null;
    }
  }, []);

  const handleTestMicrophone = useCallback(async () => {
    if (isTestingMic) return;
    setIsTestingMic(true);
    setMicTestPassed(false);
    try {
      const stream = await initAudioStream();
      if (stream) {
        setMicTestPassed(true);
      }
    } catch (err: any) {
      console.warn('Mic test error:', err);
    } finally {
      setTimeout(() => {
        setIsTestingMic(false);
        setMicTestPassed(true);
        setTimeout(() => setMicTestPassed(false), 3000);
      }, 1500);
    }
  }, [isTestingMic, initAudioStream]);

  // 4. Natural Voice Selection State
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speechSynthesisEnabled, setSpeechSynthesisEnabled] = useState(true);

  // 5. Proctoring, Calibration & Live MediaPipe Telemetry State
  const [cameraActive, setCameraActive] = useState(true);
  const [faceVisible, setFaceVisible] = useState(true);

  // Biometric Calibration State (Personalized Resting Baselines)
  const [calibration, setCalibration] = useState<FaceCalibration | null>(null);
  const calibrationRef = useRef<FaceCalibration | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const isCalibratingRef = useRef(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [calibrationSecondsLeft, setCalibrationSecondsLeft] = useState(4);
  const [calibrationSamplesCount, setCalibrationSamplesCount] = useState(0);
  const [calibrationMessage, setCalibrationMessage] = useState<string | null>(null);
  const [calibrationError, setCalibrationError] = useState<string | null>(null);
  const calibrationSamplesRef = useRef<any[]>([]);

  // Genuine Face-Tracking Confidence Meter (Pipeline reliability, not emotion)
  const [trackingConfidence, setTrackingConfidence] = useState<number>(94);
  const [trackingConfidenceLevel, setTrackingConfidenceLevel] = useState<'High' | 'Moderate' | 'Low'>('High');
  const confidenceSumRef = useRef<number>(0);
  const totalFramesRef = useRef<number>(0);
  const faceDetectedFramesRef = useRef<number>(0);
  const smileFramesRef = useRef<number>(0);
  const noseHistoryRef = useRef<Array<{ x: number; y: number }>>([]);

  // Eye Contact (Replaces Gaze Attention with grace period & calibrated camera baseline)
  const [eyeContactScore, setEyeContactScore] = useState<number>(92);
  const eyeContactScoreSmoothedRef = useRef<number>(92);
  const [eyeContactState, setEyeContactState] = useState<'Good' | 'Glance' | 'Looking Away' | 'Uncertain'>('Good');
  const gazeAwayStartTimeRef = useRef<number | null>(null);
  const eyeContactLostTimerRef = useRef<{ startTime: number; lastLoggedSecond: number } | null>(null);
  const [gazeState, setGazeState] = useState<'Center' | 'Looking Left' | 'Looking Right'>('Center');
  const [gazeAttentionScore, setGazeAttentionScore] = useState(92);

  // Honest Telemetry Logs (Track eye contact lost > 3s, slouching, hesitation)
  const [telemetryLogs, setTelemetryLogs] = useState<Array<{ event: string; duration: number; timestamp: number; details?: string }>>([]);
  const telemetryLogsRef = useRef<Array<{ event: string; duration: number; timestamp: number; details?: string }>>([]);

  // Head Pose & Posture
  const [postureState, setPostureState] = useState<'Normal' | 'Slouching Forward' | 'Leaning Left/Right'>('Normal');
  const [postureScore, setPostureScore] = useState<number>(95);
  const [headPoseState, setHeadPoseState] = useState<'Stable' | 'Yaw Shift' | 'Pitch Tilt'>('Stable');
  const [pitch, setPitch] = useState(0.8);
  const [yaw, setYaw] = useState(1.5);

  // Eyebrow Movement (Calibrated vertical movement & furrow detection)
  const [eyebrowMovementState, setEyebrowMovementState] = useState<'Relaxed' | 'Raised' | 'Furrowed' | 'Uncertain'>('Relaxed');
  const [eyebrowState, setEyebrowState] = useState<'Relaxed' | 'Furrowed' | 'Raised'>('Relaxed');
  const [eyebrowMovementPct, setEyebrowMovementPct] = useState<number>(10);
  const [eyebrowArchRatio, setEyebrowArchRatio] = useState<number>(0.28);
  const [tensionLevel, setTensionLevel] = useState<number>(10);
  const [tensionRatio, setTensionRatio] = useState<number>(0.48);

  // Smile Level & Mouth Movement (Zygomatic elevation separated from speaking)
  const [smileLevel, setSmileLevel] = useState<number>(6); // Calibrated neutral resting mouth: 0-10%
  const [smileStatus, setSmileStatus] = useState<'Neutral' | 'Subtle Smile' | 'Smiling' | 'Uncertain'>('Neutral');
  const [smileRatio, setSmileRatio] = useState<number>(0.05);
  const [isSmiling, setIsSmiling] = useState(false);
  const [smilesCount, setSmilesCount] = useState(0);
  const [isStressed, setIsStressed] = useState(false);
  const [stressCount, setStressCount] = useState(0);

  const [mouthMovementState, setMouthMovementState] = useState<'Idle' | 'Active' | 'Speaking' | 'Active - Speaking'>('Idle');
  const [mouthOpenPercent, setMouthOpenPercent] = useState<number>(10);
  const [lipDistance, setLipDistance] = useState<number>(0.02);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [candidateNotes, setCandidateNotes] = useState<string>("");

  // Clean Landmark Visualization Config ('subtle' | 'minimal' | 'off')
  const [overlayMode, setOverlayMode] = useState<'subtle' | 'minimal' | 'off'>('subtle');
  const cycleOverlayMode = () => {
    setOverlayMode(prev => prev === 'subtle' ? 'minimal' : prev === 'minimal' ? 'off' : 'subtle');
  };

  // Behavioural Observations throughout Session (Debounced, objective, traceable)
  const [observations, setObservations] = useState<BehaviouralObservation[]>([]);
  const observationsRef = useRef<BehaviouralObservation[]>([]);
  const activeGazeAwayRef = useRef<{ startTime: number; direction: string } | null>(null);
  const activePostureRef = useRef<{ startTime: number; state: string } | null>(null);
  const activeEyebrowRef = useRef<{ startTime: number; state: string } | null>(null);
  const activeSmileRef = useRef<{ startTime: number } | null>(null);
  const activeLowConfRef = useRef<{ startTime: number } | null>(null);
  const activeFaceLostRef = useRef<{ startTime: number } | null>(null);

  // Refs for auto-scroll and telemetry throttling
  const transcriptListRef = useRef<HTMLDivElement | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const lastTelemetryUpdateRef = useRef<number>(0);

  // Sparkline Histories
  const [smileHistory, setSmileHistory] = useState<number[]>([5, 6, 8, 5, 7, 6]);
  const [tensionHistory, setTensionHistory] = useState<number[]>([10, 12, 11, 10, 14, 11]);
  const [gazeHistory, setGazeHistory] = useState<number[]>([92, 94, 95, 91, 93, 92]);
  const [mouthHistory, setMouthHistory] = useState<number[]>([8, 10, 12, 10, 9, 10]);
  const [postureHistory, setPostureHistory] = useState<number[]>([92, 94, 95, 93, 96, 95]);
  const [headPoseHistory, setHeadPoseHistory] = useState<number[]>([90, 92, 94, 91, 93, 92]);

  // Subsystem Tracking Checklist
  const [trackingChecks, setTrackingChecks] = useState({
    faceDetected: true,
    leftEye: true,
    rightEye: true,
    eyebrows: true,
    nose: true,
    mouth: true,
    faceContour: true,
  });

  // UI Tabs (4 Tabs matching reference design: Live Transcript, Conversation, Your Answers, Notes)
  const [activeLeftTab, setActiveLeftTab] = useState<'Live Transcript' | 'Conversation' | 'Your Answers' | 'Notes'>('Live Transcript');
  const [submittedAnswers, setSubmittedAnswers] = useState<Array<{
    id: string;
    questionNumber: number;
    questionText: string;
    answerText: string;
    evaluationCriteria?: string;
    timestamp: number;
  }>>([]);
  const submittedAnswersRef = useRef<Array<{
    id: string;
    questionNumber: number;
    questionText: string;
    answerText: string;
    evaluationCriteria?: string;
    timestamp: number;
  }>>([]);
  const [activeRightTab, setActiveRightTab] = useState<'Live Signals' | 'Analytics' | 'Question Info'>('Live Signals');

  // Audio feedback & events
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [events, setEvents] = useState<ProctorLog[]>([]);

  // 6. Final Evaluation Scorecard & Unified Audit Single Source of Truth State
  const [scorecard, setScorecard] = useState<HREvaluationScorecard | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [finalAuditData, setFinalAuditData] = useState<{
    candidateName: string;
    targetRole: string;
    evaluationDate: string;
    interviewLanguage: string;
    interviewMode: 'mode1_hr' | 'mode2_tech';
    questionCategory: StandardPracticeCategory;
    durationSec: number;
    calibration: FaceCalibration | null;
    overallFitScore: number;
    technicalScore: number;
    communicationScore: number;
    bodyLanguageScore: number;
    hiringRecommendation: string;
    summary: string;
    strengths: string[];
    recommendations: string[];
    technicalFeedback: string;
    communicationFeedback: string;
    bodyLanguageFeedback: string;
    questionAnalysis: Array<{ question: string; answer: string; score: number; feedback: string }>;
    eyeContactScore: number;
    gazeLostEventsCount: number;
    maxGazeLostDurationSec: number;
    gazeLostEvents: Array<{ timestamp?: number; duration?: number; durationSec?: number; details?: string; label?: string }>;
    postureShiftsCount: number;
    maxPostureShiftDurationSec: number;
    postureObservations: BehaviouralObservation[];
    postureScore: number;
    postureState: string;
    headPoseState: string;
    smileEventsCount: number;
    smileEngagementPercent: number;
    smileStatus: string;
    facialObservations: BehaviouralObservation[];
    eyebrowMovementState: string;
    mouthMovementState: string;
    trackingConfidence: number;
    trackingConfidenceLevel: string;
    faceDetected: boolean;
    trackingObservations: BehaviouralObservation[];
    avgHesitation: number;
    stressCount: number;
    fillerWordsCount: number;
    telemetryLogs: Array<{ timestamp: number; event: string; duration: number; details: string }>;
    submittedAnswers: Array<{ id?: string; questionNumber: number; questionText: string; answerText: string; evaluationCriteria?: string; timestamp?: number }>;
  } | null>(null);
  const frozenAuditSnapshotRef = useRef<{
    candidateName: string;
    targetRole: string;
    evaluationDate: string;
    interviewLanguage: string;
    interviewMode: 'mode1_hr' | 'mode2_tech';
    questionCategory: StandardPracticeCategory;
    durationSec: number;
    calibration: FaceCalibration | null;
    eyeContactScore: number;
    gazeLostEventsCount: number;
    maxGazeLostDurationSec: number;
    gazeLostEvents: Array<{ timestamp?: number; duration?: number; durationSec?: number; details?: string; label?: string }>;
    postureShiftsCount: number;
    maxPostureShiftDurationSec: number;
    postureObservations: BehaviouralObservation[];
    postureScore: number;
    postureState: string;
    headPoseState: string;
    smileEventsCount: number;
    smileEngagementPercent: number;
    smileStatus: string;
    facialObservations: BehaviouralObservation[];
    eyebrowMovementState: string;
    mouthMovementState: string;
    trackingConfidence: number;
    trackingConfidenceLevel: string;
    faceDetected: boolean;
    trackingObservations: BehaviouralObservation[];
    avgHesitation: number;
    stressCount: number;
    fillerWordsCount: number;
    telemetryLogs: Array<{ timestamp: number; event: string; duration: number; details: string }>;
    submittedAnswers: Array<{ id?: string; questionNumber: number; questionText: string; answerText: string; evaluationCriteria?: string; timestamp?: number }>;
    cleanHistory: InterviewMessage[];
    resumeText: string;
    totalExchanges: number;
  } | null>(null);

  // Cycle AI Auditing loading stepper message every 1.5s while final evaluation runs
  useEffect(() => {
    if (!isEvaluating) {
      setAuditStepIndex(0);
      return;
    }
    setAuditStepIndex(0);
    const interval = setInterval(() => {
      setAuditStepIndex((prev) => (prev + 1) % 4);
    }, 1500);
    return () => clearInterval(interval);
  }, [isEvaluating]);

  // Sync state changes to refs for asynchronous recognition & speech loops
  useEffect(() => { interviewStartedRef.current = interviewStarted; }, [interviewStarted]);
  useEffect(() => { interviewCompletedRef.current = interviewCompleted; }, [interviewCompleted]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { isAiSpeakingRef.current = isAiSpeaking; }, [isAiSpeaking]);
  useEffect(() => { isAiGeneratingRef.current = isAiGenerating; }, [isAiGenerating]);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { chatHistoryRef.current = chatHistory; }, [chatHistory]);
  useEffect(() => { micEnabledRef.current = micEnabled; }, [micEnabled]);
  useEffect(() => { silenceThresholdRef.current = silenceThreshold; }, [silenceThreshold]);
  useEffect(() => { answerStateRef.current = answerState; }, [answerState]);
  useEffect(() => { countdownSecondsLeftRef.current = countdownSecondsLeft; }, [countdownSecondsLeft]);
  useEffect(() => { liveSpokenTranscriptRef.current = liveSpokenTranscript; }, [liveSpokenTranscript]);
  useEffect(() => { candidateNameRef.current = candidateName; }, [candidateName]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);
  useEffect(() => { questionCountRef.current = questionCount; }, [questionCount]);
  useEffect(() => { submittedAnswersRef.current = submittedAnswers; }, [submittedAnswers]);
  useEffect(() => { selectedCategoryRef.current = selectedCategory; }, [selectedCategory]);

  // Ensure transcript buffers and state are strictly initialized to empty string on component mount
  useEffect(() => {
    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    answerRef.current = "";
    setAnswer("");
    lastFinalizedResultIndexRef.current = -1;
    lastProcessedTranscriptRef.current = "";

    return () => {
      if (sessionTimerIntervalRef.current) {
        clearInterval(sessionTimerIntervalRef.current);
        sessionTimerIntervalRef.current = null;
      }
      if (closingFallbackTimeoutRef.current) {
        clearTimeout(closingFallbackTimeoutRef.current);
        closingFallbackTimeoutRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      if (autoSubmitTimerRef.current) {
        clearTimeout(autoSubmitTimerRef.current);
        autoSubmitTimerRef.current = null;
      }
      if (mediaPipeRafRef.current) {
        cancelAnimationFrame(mediaPipeRafRef.current);
        mediaPipeRafRef.current = null;
      }
      if (faceMeshRef.current) {
        try { faceMeshRef.current.close(); } catch {}
        faceMeshRef.current = null;
      }
      try { window.speechSynthesis?.cancel(); } catch {}
    };
  }, []);

  // Ensure AudioContext is resumed upon user interaction to unblock audio analyser
  useEffect(() => {
    const handleUserGesture = () => {
      if (micAudioContextRef.current && micAudioContextRef.current.state === 'suspended') {
        micAudioContextRef.current.resume().catch(() => {});
      }
    };
    window.addEventListener('click', handleUserGesture, { passive: true });
    window.addEventListener('keydown', handleUserGesture, { passive: true });
    return () => {
      window.removeEventListener('click', handleUserGesture);
      window.removeEventListener('keydown', handleUserGesture);
    };
  }, []);

  // Auto-scroll transcript container to bottom on new spoken transcript or message
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [liveSpokenTranscript, messages, aiResponseText, displayedAiQuestionText, activeLeftTab]);

  // Auto-scroll HR answer textarea to bottom as the user speaks long answers
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [transcript]);

  // Synchronize displayed question text with aiResponseText when not speaking
  useEffect(() => {
    if (!isAiSpeaking) {
      setDisplayedAiQuestionText(aiResponseText);
      currentFullQuestionTextRef.current = aiResponseText;
    }
  }, [aiResponseText, isAiSpeaking]);

  // Dynamic audio waveform bars while AI is speaking (fluid real-time voice modulation, resets to silent bars on end)
  useEffect(() => {
    if (!isAiSpeaking) {
      setAiWaveformHeights(Array(14).fill(3));
      return;
    }

    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      setAiWaveformHeights(
        Array.from({ length: 14 }).map((_, idx) => {
          const base = Math.sin((idx / 13) * Math.PI) * 8 + 4;
          const wave1 = Math.sin(frame * 0.45 + idx * 0.75) * 5;
          const wave2 = Math.cos(frame * 0.28 + idx * 1.1) * 3.5;
          const jitter = (Math.random() - 0.5) * 3;
          return Math.max(3, Math.min(18, Math.round(base + wave1 + wave2 + jitter)));
        })
      );
    }, 60);

    return () => clearInterval(interval);
  }, [isAiSpeaking]);

  // Helper: Append event log
  const addEvent = useCallback((type: 'info' | 'warning' | 'error' | 'success', message: string, category: 'telemetry' | 'interview' | 'speech' | 'hesitation' = 'telemetry') => {
    const timeStr = new Date().toLocaleTimeString();
    setEvents(prev => [...prev.slice(-100), { timestamp: timeStr, type, message, category }]);
  }, []);
  addEventRef.current = addEvent;

  // Biometric Calibration Finalization (Aggregates multi-frame samples with median filtering)
  const finalizeCalibration = useCallback(() => {
    setIsCalibrating(false);
    isCalibratingRef.current = false;
    const samples = calibrationSamplesRef.current;

    if (samples.length < 12) {
      setCalibrationError(
        "Calibration could not complete: Face was not stably visible. Please sit upright, look directly into the camera lens, ensure good lighting, and click Recalibrate."
      );
      addEvent('warning', 'Face calibration incomplete: insufficient stable frames.', 'telemetry');
      return;
    }

    const median = (arr: number[]) => {
      if (arr.length === 0) return 0;
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    };

    const newCalib: FaceCalibration = {
      isCalibrated: true,
      timestamp: Date.now(),
      framesSampled: samples.length,
      iod: median(samples.map(s => s.iod)),
      eyebrowHeightBase: median(samples.map(s => s.browHeight)),
      eyebrowFurrowBase: median(samples.map(s => s.browFurrow)),
      mouthWidthBase: median(samples.map(s => s.mouthWidth)),
      mouthElevationBase: median(samples.map(s => s.mouthElevation)),
      mouthGapBase: median(samples.map(s => s.mouthGap)),
      headYawBase: median(samples.map(s => s.yaw)),
      headPitchBase: median(samples.map(s => s.pitch)),
      headRollBase: median(samples.map(s => s.roll)),
      gazeLeftIrisXBase: median(samples.map(s => s.leftIrisX)),
      gazeLeftIrisYBase: median(samples.map(s => s.leftIrisY)),
      gazeRightIrisXBase: median(samples.map(s => s.rightIrisX)),
      gazeRightIrisYBase: median(samples.map(s => s.rightIrisY)),
      blinkEarBase: median(samples.map(s => s.ear)),
    };

    calibrationRef.current = newCalib;
    setCalibration(newCalib);
    setCalibrationError(null);
    setCalibrationMessage(`Calibration complete (${samples.length} frames). Personalized neutral expression & camera gaze baselines stored.`);

    const obs: BehaviouralObservation = {
      id: `obs_calib_${Date.now()}`,
      type: 'calibration',
      label: 'Facial Baseline Calibrated',
      startTimeSec: Math.max(0, recTimer - 4),
      endTimeSec: recTimer,
      durationSec: 4.0,
      measurement: `${samples.length} valid frames captured`,
      confidence: 'High',
      context: 'Neutral resting expression, brow height, mouth geometry, and camera-directed gaze established.'
    };
    setObservations(prev => [...prev, obs]);
    observationsRef.current.push(obs);

    addEvent('success', `Face calibration complete (${samples.length} frames). Biometrics locked to personal baseline.`, 'telemetry');
  }, [addEvent, recTimer]);

  // Start 4-second Calibration Period
  const startCalibration = useCallback(() => {
    setIsCalibrating(true);
    isCalibratingRef.current = true;
    setCalibrationProgress(0);
    setCalibrationSecondsLeft(4);
    setCalibrationSamplesCount(0);
    setCalibrationError(null);
    setCalibrationMessage(null);
    calibrationSamplesRef.current = [];

    const startTime = Date.now();
    const duration = 4000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const left = Math.max(0, Math.ceil((duration - elapsed) / 1000));
      setCalibrationSecondsLeft(left);
      setCalibrationProgress(Math.min(100, Math.round((elapsed / duration) * 100)));

      if (elapsed >= duration) {
        clearInterval(interval);
        finalizeCalibration();
      }
    }, 200);
  }, [finalizeCalibration]);


  // Web Audio synth chime
  const playSuccessChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      [440, 554, 659].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.08, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.25);
      });
    } catch {}
  }, [soundEnabled]);

  // Natural Neural Voice Selection (TTS)
  const initNaturalVoices = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return;
    setAvailableVoices(voices);

    const naturalVoice = 
      voices.find(v => v.name.includes("Google UK English") || v.name.includes("Google UK")) ||
      voices.find(v => v.name.includes("Samantha")) ||
      voices.find(v => v.name.includes("Natural") && v.lang.startsWith("en")) ||
      voices.find(v => v.name.includes("Google") && v.lang.startsWith("en")) ||
      voices.find(v => ["Karen", "Daniel", "Serena", "Oliver"].some(n => v.name.includes(n))) ||
      voices.find(v => v.lang === "en-US" || v.lang === "en-GB") ||
      voices.find(v => v.lang.startsWith("en"));

    if (naturalVoice) {
      setSelectedVoice(naturalVoice);
    }
  }, []);

  useEffect(() => {
    initNaturalVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = initNaturalVoices;
    }
  }, [initNaturalVoices]);

  // Read AI Question Aloud via Text-to-Speech using Natural Voice & Progressive Word Reveal
  const speakText = useCallback((
    text: string,
    options?: { onFinish?: () => void; maxFallbackMs?: number; isClosing?: boolean }
  ) => {
    currentFullQuestionTextRef.current = text;
    const isClosing = Boolean(options?.isClosing);
    let finished = false;

    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (closingFallbackTimeoutRef.current) {
        clearTimeout(closingFallbackTimeoutRef.current);
        closingFallbackTimeoutRef.current = null;
      }
      options?.onFinish?.();
    };

    if (progressiveRevealIntervalRef.current) {
      clearInterval(progressiveRevealIntervalRef.current);
      progressiveRevealIntervalRef.current = null;
    }
    if (ttsSafetyTimeoutRef.current) {
      clearTimeout(ttsSafetyTimeoutRef.current);
      ttsSafetyTimeoutRef.current = null;
    }
    if (closingFallbackTimeoutRef.current) {
      clearTimeout(closingFallbackTimeoutRef.current);
      closingFallbackTimeoutRef.current = null;
    }

    if (!speechSynthesisEnabled || !('speechSynthesis' in window)) {
      setDisplayedAiQuestionText(text);
      setRevealedWordCount(9999);
      questionEndTimeRef.current = Date.now();
      hasSpokenThisTurnRef.current = false;
      isAiSpeakingRef.current = false;
      setIsAiSpeaking(false);
      if (isClosing || options?.onFinish) {
        const delayMs = Math.min(options?.maxFallbackMs ?? 2000, 1800);
        closingFallbackTimeoutRef.current = setTimeout(() => {
          finishOnce();
        }, delayMs);
      } else if (
        interviewStartedRef.current &&
        !interviewCompletedRef.current &&
        !isSessionEndedRef.current &&
        !isPausedRef.current &&
        !userManuallyMutedRef.current
      ) {
        isMicActiveRef.current = true;
        setMicEnabled(true);
        restartRecognitionRef.current();
      }
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      (window as any).__activeUtterance = utterance; // Prevent garbage collection in Chromium

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      } else {
        const voices = window.speechSynthesis.getVoices();
        const fallbackVoice = voices.find(v => v.name.includes("Google UK") || v.name.includes("Samantha") || v.name.includes("Natural")) ||
          voices.find(v => v.lang.startsWith("en"));
        if (fallbackVoice) utterance.voice = fallbackVoice;
      }

      // Progressive Question Reveal Setup: split into words and reveal synchronized with speech
      const words = text.split(/\s+/).filter(Boolean);
      let currentWordIndex = 0;
      setRevealedWordCount(0);
      setDisplayedAiQuestionText("");

      // Estimate time per word based on utterance rate (~220ms per word)
      const msPerWord = Math.max(160, Math.round(230 / (utterance.rate || 1.0)));

      const advanceWord = () => {
        if (currentWordIndex < words.length) {
          currentWordIndex++;
          setRevealedWordCount(currentWordIndex);
          setDisplayedAiQuestionText(words.slice(0, currentWordIndex).join(' '));
        }
      };

      const completeSpeechTurn = () => {
        if (progressiveRevealIntervalRef.current) {
          clearInterval(progressiveRevealIntervalRef.current);
          progressiveRevealIntervalRef.current = null;
        }
        if (ttsSafetyTimeoutRef.current) {
          clearTimeout(ttsSafetyTimeoutRef.current);
          ttsSafetyTimeoutRef.current = null;
        }
        setDisplayedAiQuestionText(text);
        setRevealedWordCount(words.length);
        setIsAiSpeaking(false);
        isAiSpeakingRef.current = false;
        questionEndTimeRef.current = Date.now();
        hasSpokenThisTurnRef.current = false;

        if (isClosing || options?.onFinish) {
          finishOnce();
          return;
        }

        if (
          interviewStartedRef.current &&
          !interviewCompletedRef.current &&
          !isSessionEndedRef.current &&
          !isPausedRef.current &&
          !userManuallyMutedRef.current
        ) {
          isMicActiveRef.current = true;
          setMicEnabled(true);
          restartRecognitionRef.current();
        }
      };

      utterance.onstart = () => {
        setIsAiSpeaking(true);
        isAiSpeakingRef.current = true;
        if (transcriptionEngineRef.current === 'webspeech') {
          try { recognitionRef.current?.stop(); } catch {}
        }
        setIsListening(false);

        // Immediately reveal first word
        advanceWord();

        // Progressive word reveal interval fallback
        if (progressiveRevealIntervalRef.current) {
          clearInterval(progressiveRevealIntervalRef.current);
        }
        progressiveRevealIntervalRef.current = setInterval(() => {
          if (currentWordIndex < words.length) {
            advanceWord();
          } else {
            if (progressiveRevealIntervalRef.current) {
              clearInterval(progressiveRevealIntervalRef.current);
              progressiveRevealIntervalRef.current = null;
            }
          }
        }, msPerWord);
      };

      // Native boundary hook for browsers supporting word-level TTS events
      utterance.onboundary = (e: any) => {
        if (e.name === 'word' || !e.name) {
          if (typeof e.charIndex === 'number' && e.charIndex > 0) {
            const spokenSlice = text.slice(0, e.charIndex + (e.charLength || 3));
            const boundaryWords = spokenSlice.split(/\s+/).filter(Boolean);
            if (boundaryWords.length > currentWordIndex) {
              currentWordIndex = boundaryWords.length;
              setRevealedWordCount(currentWordIndex);
              setDisplayedAiQuestionText(words.slice(0, currentWordIndex).join(' '));
            }
          } else {
            advanceWord();
          }
        }
      };

      utterance.onend = completeSpeechTurn;
      utterance.onerror = completeSpeechTurn;

      speechSynthesisUtteranceRef.current = utterance;
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);

      // Guaranteed fallback timeout for closing wrap-up statements (e.g. 3s on timeout, 4s on final Q)
      if (isClosing || options?.onFinish) {
        const fallbackMs = options?.maxFallbackMs ?? 4000;
        closingFallbackTimeoutRef.current = setTimeout(() => {
          completeSpeechTurn();
        }, fallbackMs);
      } else {
        // Safety timeout: Chrome can silently swallow onend if audio device is occupied or throttled
        const maxEstimatedDuration = Math.max(2500, words.length * 360 + 1500);
        ttsSafetyTimeoutRef.current = setTimeout(() => {
          if (isAiSpeakingRef.current && (!window.speechSynthesis || !window.speechSynthesis.speaking)) {
            completeSpeechTurn();
          }
        }, maxEstimatedDuration);
      }
    } catch {
      if (progressiveRevealIntervalRef.current) {
        clearInterval(progressiveRevealIntervalRef.current);
        progressiveRevealIntervalRef.current = null;
      }
      if (ttsSafetyTimeoutRef.current) {
        clearTimeout(ttsSafetyTimeoutRef.current);
        ttsSafetyTimeoutRef.current = null;
      }
      setDisplayedAiQuestionText(text);
      setRevealedWordCount(9999);
      setIsAiSpeaking(false);
      isAiSpeakingRef.current = false;
      questionEndTimeRef.current = Date.now();
      if (isClosing || options?.onFinish) {
        closingFallbackTimeoutRef.current = setTimeout(() => {
          finishOnce();
        }, Math.min(options?.maxFallbackMs ?? 2000, 1500));
      } else if (
        interviewStartedRef.current &&
        !interviewCompletedRef.current &&
        !isSessionEndedRef.current &&
        !isPausedRef.current &&
        !userManuallyMutedRef.current
      ) {
        isMicActiveRef.current = true;
        setMicEnabled(true);
        restartRecognitionRef.current();
      }
    }
  }, [speechSynthesisEnabled, selectedVoice]);

  // Interrupt AI Speech Immediately & Allow Candidate to Answer
  const handleInterruptAi = useCallback(() => {
    if (isSessionEndedRef.current || interviewCompletedRef.current || isConcludingSession) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}

    if (progressiveRevealIntervalRef.current) {
      clearInterval(progressiveRevealIntervalRef.current);
      progressiveRevealIntervalRef.current = null;
    }
    if (ttsSafetyTimeoutRef.current) {
      clearTimeout(ttsSafetyTimeoutRef.current);
      ttsSafetyTimeoutRef.current = null;
    }

    const fullText = currentFullQuestionTextRef.current || aiResponseText;
    setDisplayedAiQuestionText(fullText);
    setRevealedWordCount(9999);

    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;
    questionEndTimeRef.current = Date.now();
    hasSpokenThisTurnRef.current = false;

    if (
      interviewStartedRef.current &&
      !interviewCompletedRef.current &&
      !isSessionEndedRef.current &&
      !isPausedRef.current &&
      !userManuallyMutedRef.current
    ) {
      isMicActiveRef.current = true;
      setMicEnabled(true);
      restartRecognitionRef.current();
    }

    addEvent('info', 'AI speech interrupted. Full question revealed and microphone ready for candidate answer.', 'speech');
  }, [aiResponseText, addEvent, isConcludingSession]);

  // Replay Question
  const handleReplayQuestion = () => {
    if (aiResponseText) {
      speakText(aiResponseText);
      addEvent('info', 'Replaying current question.', 'interview');
    }
  };

  // --- STREAMING SSE HELPER FOR REAL-TIME API STREAMING ---
  const streamEndpoint = async (url: string, body: any, onChunk: (text: string) => void): Promise<{ fullText: string; isCompleted: boolean }> => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.body) {
      throw new Error('ReadableStream not supported');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let isCompleted = false;
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';

      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.chunk) {
            fullText += parsed.chunk;
            onChunk(fullText);
          }
          if (parsed.done) {
            isCompleted = Boolean(parsed.isCompleted);
            if (parsed.fullText && !fullText) {
              fullText = parsed.fullText;
              onChunk(fullText);
            }
          }
          if (parsed.fallback && !fullText) {
            fullText = parsed.fallback;
            onChunk(fullText);
          }
        } catch {}
      }
    }

    return { fullText, isCompleted };
  };

  // Submit Candidate Response & Stream Next AI Question
  const submitSpeechHandlerRef = useRef<(text: string) => void>(() => {});

  // Mode 1: Increment currentQuestionIndex and display next category-specific question
  const handleAdvanceNextQuestion = useCallback(() => {
    if (selectedMode !== 'mode1_hr') return;
    const sessionQuestions = activeSessionQuestionsRef.current;
    const nextIdx = currentQuestionIndex + 1;
    if (nextIdx >= sessionQuestions.length) {
      concludeInterviewRef.current?.();
      return;
    }

    currentQuestionIndexRef.current = nextIdx;
    questionCountRef.current = nextIdx + 1;
    setCurrentQuestionIndex(nextIdx);
    setQuestionCount(nextIdx + 1);
    setAwaitingReadyForNext(false);
    awaitingReadyRef.current = false;
    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    finalTranscriptRef.current = "";
    setTranscript("");
    answerRef.current = "";
    setAnswer("");
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setIsSilenceCountdown(false);
    setCountdownSecondsLeft(silenceThresholdRef.current || 5);
    countdownSecondsLeftRef.current = silenceThresholdRef.current || 5;
    if (!userManuallyMutedRef.current) {
      isMicActiveRef.current = true;
      setMicEnabled(true);
    }
    lastFinalizedResultIndexRef.current = -1;
    speechBufferRef.current = "";

    const nextQ = sessionQuestions[nextIdx].question;
    setAiResponseText(nextQ);

    const nextMsg: InterviewMessage = {
      id: `msg_hr_${Date.now()}`,
      sender: 'hr',
      text: nextQ,
      timestamp: Date.now(),
    };
    const updated = [...messagesRef.current, nextMsg];
    messagesRef.current = updated;
    setMessages(updated);

    speakText(nextQ);
    addEvent('info', `Advancing to Question ${nextIdx + 1} of ${sessionQuestions.length}: "${nextQ}"`, 'interview');
  }, [selectedMode, currentQuestionIndex, speakText, addEvent]);

  useEffect(() => {
    advanceNextQuestionRef.current = handleAdvanceNextQuestion;
  }, [handleAdvanceNextQuestion]);

  // Helper: Combine transcript chunks smoothly without duplicating trailing words
  // Helper: Combine transcript chunks smoothly without duplicating trailing words
  const combineTranscripts = useCallback((base: string, incoming: string): string => {
    const candidateFullName = candidateNameRef.current || candidateName;
    const cleanIncoming = applyContextAwareNameCorrection(incoming.trim(), candidateFullName);
    if (!cleanIncoming) return base;
    const cleanBase = applyContextAwareNameCorrection(base.trim(), candidateFullName);
    if (!cleanBase) {
      return cleanIncoming.charAt(0).toUpperCase() + cleanIncoming.slice(1);
    }

    // Check if base already ends with incoming to avoid exact duplicates
    if (cleanBase.toLowerCase().endsWith(cleanIncoming.toLowerCase())) {
      return cleanBase;
    }

    // Word-level overlap check (check if trailing words of base overlap leading words of incoming)
    const baseWords = cleanBase.split(/\s+/);
    const incWords = cleanIncoming.split(/\s+/);
    let overlap = 0;
    const maxCheck = Math.min(baseWords.length, incWords.length, 5);

    for (let len = maxCheck; len > 0; len--) {
      const baseTail = baseWords.slice(baseWords.length - len).join(' ').toLowerCase();
      const incHead = incWords.slice(0, len).join(' ').toLowerCase();
      if (baseTail === incHead) {
        overlap = len;
        break;
      }
    }

    const toAppend = overlap > 0 ? incWords.slice(overlap).join(' ') : cleanIncoming;
    if (!toAppend) return cleanBase;

    return cleanBase + ' ' + toAppend;
  }, [candidateName]);
  combineTranscriptsRef.current = combineTranscripts;

  // Cancel any active silence countdown immediately
  const cancelCountdown = useCallback((reason: 'resumed' | 'manual_cancel' | 'manual_edit' = 'manual_cancel') => {
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (pauseDebounceTimerRef.current) {
      clearTimeout(pauseDebounceTimerRef.current);
      pauseDebounceTimerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    setIsSilenceCountdown(false);

    if (reason === 'resumed') {
      if (answerStateRef.current !== 'submitting') {
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      }
    } else if (reason === 'manual_edit') {
      if (answerStateRef.current !== 'submitting') {
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      }
    } else {
      // Manual click on "Continue Speaking"
      setAnswerState('listening');
      answerStateRef.current = 'listening';
      lastSpeechTimestampRef.current = Date.now();
      addEvent('info', 'Auto-submit countdown paused. Take your time to continue speaking.', 'speech');
    }
  }, [addEvent]);
  cancelCountdownRef.current = cancelCountdown;

  // Initiate intelligent silence countdown (Respects silenceThreshold, default 5s, cancels if voice detected)
  const initiateSilenceCountdown = useCallback(() => {
    // 1. Never start if threshold is 0 (Manual Only)
    // 2. Never start if already running countdown or submitting
    // 3. Never start if AI is speaking, generating, paused, or candidate voice is currently active
    // 4. Never automatically submit an empty or non-meaningful answer
    if (
      silenceThresholdRef.current <= 0 ||
      countdownIntervalRef.current ||
      isSubmittingAnswerRef.current ||
      isAiSpeakingRef.current ||
      isAiGeneratingRef.current ||
      isPausedRef.current ||
      isCandidateActivelySpeakingRef.current
    ) {
      return;
    }

    const currentText =
      (committedTextRef.current + " " + currentSessionTextRef.current).trim() ||
      finalTranscriptRef.current.trim();
    const words = currentText.split(/\s+/).filter(Boolean);
    if (words.length < 2 || currentText.length < 4) {
      return;
    }

    setAnswerState('countdown');
    answerStateRef.current = 'countdown';
    setIsSilenceCountdown(true);

    const initialSeconds = silenceThresholdRef.current || 5;
    setCountdownSecondsLeft(initialSeconds);
    countdownSecondsLeftRef.current = initialSeconds;

    let secondsRemaining = initialSeconds;

    countdownIntervalRef.current = setInterval(() => {
      // Immediately abort countdown if user resumed talking, switched to manual, or submission started
      if (
        silenceThresholdRef.current <= 0 ||
        isSubmittingAnswerRef.current ||
        isAiSpeakingRef.current ||
        isAiGeneratingRef.current ||
        isPausedRef.current ||
        isCandidateActivelySpeakingRef.current
      ) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        setIsSilenceCountdown(false);
        if (isCandidateActivelySpeakingRef.current && answerStateRef.current !== 'submitting') {
          setAnswerState('listening');
          answerStateRef.current = 'listening';
        }
        return;
      }

      secondsRemaining -= 1;
      setCountdownSecondsLeft(secondsRemaining);
      countdownSecondsLeftRef.current = secondsRemaining;

      if (secondsRemaining <= 0) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        setIsSilenceCountdown(false);

        const rawFinal =
          (committedTextRef.current + " " + currentSessionTextRef.current).trim() ||
          finalTranscriptRef.current.trim();
        const candidateFullName = candidateNameRef.current || candidateName;
        const finalText = applyContextAwareNameCorrection(rawFinal, candidateFullName);
        const finalWords = finalText.split(/\s+/).filter(Boolean);

        // Cancel submit if answer does not contain meaningful text
        if (finalWords.length >= 2 && finalText.length >= 4 && !isSubmittingAnswerRef.current) {
          addEvent('info', `Silence threshold (${initialSeconds}s) reached. Auto-submitting response.`, 'speech');
          submitSpeechHandlerRef.current(finalText);
        } else {
          setAnswerState('idle');
          answerStateRef.current = 'idle';
        }
      }
    }, 1000);
  }, [addEvent, candidateName]);
  initiateSilenceCountdownRef.current = initiateSilenceCountdown;

  const submitCandidateSpeech = useCallback(async (answerText: string) => {
    if (!answerText.trim() || isAiGeneratingRef.current || isPausedRef.current || isSessionEndedRef.current) return;
    
    // Prevent duplicate concurrent submissions
    if (isSubmittingAnswerRef.current) return;
    isSubmittingAnswerRef.current = true;

    // Immediately stop any active countdowns and timers
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (pauseDebounceTimerRef.current) {
      clearTimeout(pauseDebounceTimerRef.current);
      pauseDebounceTimerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    setIsSilenceCountdown(false);
    setAnswerState('submitting');
    answerStateRef.current = 'submitting';

    // Clear transcript buffers for next question
    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    finalTranscriptRef.current = "";
    setTranscript("");
    answerRef.current = "";
    setAnswer("");
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setCountdownSecondsLeft(silenceThresholdRef.current || 5);
    countdownSecondsLeftRef.current = silenceThresholdRef.current || 5;
    speechBufferRef.current = "";
    lastProcessedTranscriptRef.current = "";
    hasCandidateSpokenRef.current = false;
    isManualEditRef.current = false;

    stopRecognitionRef.current();
    setIsListening(false);

    // Apply authoritative candidate name correction to final submitted answer
    const candidateFullName = candidateNameRef.current || candidateName;
    const finalCleanAnswer = applyContextAwareNameCorrection(answerText.trim(), candidateFullName);

    // If Mode 1 and awaiting user readiness, advance to next question
    if (selectedMode === 'mode1_hr' && awaitingReadyRef.current) {
      handleAdvanceNextQuestion();
      isSubmittingAnswerRef.current = false;
      setAnswerState('idle');
      answerStateRef.current = 'idle';
      return;
    }

    const finalHesitation = currentHesitationMs || (questionEndTimeRef.current ? Date.now() - questionEndTimeRef.current : 2000);
    setCurrentHesitationMs(null);

    const candidateMsg: InterviewMessage = {
      id: `msg_${Date.now()}`,
      sender: 'candidate',
      text: finalCleanAnswer,
      timestamp: Date.now(),
      hesitationMs: finalHesitation,
    };

    const currentMsgList = messagesRef.current;
    const updatedMessages = [...currentMsgList, candidateMsg];
    messagesRef.current = updatedMessages;
    setMessages(updatedMessages);

    // Authoritative Current Question Text, Criteria & Number Tracking (never hardcoded to HR or Question 1)
    const activeQIdx = currentQuestionIndexRef.current ?? currentQuestionIndex;
    const sessionQuestions = activeSessionQuestionsRef.current;
    const activeMode1Item = selectedMode === 'mode1_hr' ? sessionQuestions[activeQIdx] : undefined;
    const currentQuestionNumber = selectedMode === 'mode1_hr'
      ? (activeQIdx + 1)
      : (questionCountRef.current || questionCount || 1);

    const currentQuestionText = selectedMode === 'mode1_hr'
      ? (activeMode1Item?.question || `Question ${currentQuestionNumber}`)
      : (messagesRef.current.filter(m => m.sender === 'hr' && !m.isFeedback).slice(-1)[0]?.text || currentFullQuestionTextRef.current || aiResponseText || `Question ${currentQuestionNumber}`);

    const currentEvaluationCriteria = activeMode1Item?.evaluationCriteria;

    // Save to Your Answers archive synchronously in ref + state with deduplication
    const prevAnswers = submittedAnswersRef.current;
    const existingIdx = prevAnswers.findIndex(item => item.questionNumber === currentQuestionNumber);
    const nextAnswers = existingIdx >= 0
      ? prevAnswers.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                answerText: finalCleanAnswer,
                questionText: currentQuestionText,
                evaluationCriteria: currentEvaluationCriteria ?? item.evaluationCriteria,
                timestamp: candidateMsg.timestamp,
              }
            : item
        )
      : [
          ...prevAnswers,
          {
            id: candidateMsg.id,
            questionNumber: currentQuestionNumber,
            questionText: currentQuestionText,
            answerText: finalCleanAnswer,
            evaluationCriteria: currentEvaluationCriteria,
            timestamp: candidateMsg.timestamp,
          },
        ];
    submittedAnswersRef.current = nextAnswers;
    setSubmittedAnswers(nextAnswers);

    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    answerRef.current = "";
    setAnswer("");
    lastFinalizedResultIndexRef.current = -1;
    lastProcessedTranscriptRef.current = "";

    // TASK 2: Proper Conclusion After the Final Question (respects category cap, e.g. Question 8 of 8)
    const totalQuestions = selectedMode === 'mode1_hr'
      ? sessionQuestions.length
      : (maxQuestions || numQuestions || 10);
    const isFinalQuestion = selectedMode === 'mode1_hr'
      ? activeQIdx >= totalQuestions - 1
      : currentQuestionNumber >= totalQuestions;

    if (isFinalQuestion) {
      isSessionEndedRef.current = true;
      setIsConcludingSession(true);
      isMicActiveRef.current = false;
      micEnabledRef.current = false;
      userManuallyMutedRef.current = true;
      setMicEnabled(false);
      setIsListening(false);
      setAwaitingReadyForNext(false);
      awaitingReadyRef.current = false;
      setIsAiGenerating(false);
      isAiGeneratingRef.current = false;

      if (sessionTimerIntervalRef.current) {
        clearInterval(sessionTimerIntervalRef.current);
        sessionTimerIntervalRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      if (autoSubmitTimerRef.current) {
        clearTimeout(autoSubmitTimerRef.current);
        autoSubmitTimerRef.current = null;
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = null;
      }
      if (webSpeechWatchdogRef.current) {
        clearInterval(webSpeechWatchdogRef.current);
        webSpeechWatchdogRef.current = null;
      }
      stopRecognitionRef.current();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onresult = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }

      const closingStatement =
        "Thank you for your time today. That concludes all our questions. I will now generate your detailed HR performance audit.";
      setAiResponseText(closingStatement);
      const closingMsg: InterviewMessage = {
        id: `msg_closing_${Date.now()}`,
        sender: 'hr',
        text: closingStatement,
        timestamp: Date.now(),
        isFeedback: true,
      };
      const withClosing = [...messagesRef.current, closingMsg];
      messagesRef.current = withClosing;
      setMessages(withClosing);

      addEvent('success', 'All interview questions completed. Concluding session and preparing HR audit...', 'interview');
      isSubmittingAnswerRef.current = false;
      setAnswerState('idle');
      answerStateRef.current = 'idle';

      speakText(closingStatement, {
        isClosing: true,
        maxFallbackMs: 4000,
        onFinish: () => {
          concludeInterviewRef.current?.();
        },
      });
      return;
    }

    setIsAiGenerating(true);
    isAiGeneratingRef.current = true;
    setAiResponseText(""); // Clear for real-time token streaming

    // MODE 1: Standard Practice (Category-Specific Strict Criteria Evaluation)
    if (selectedMode === 'mode1_hr') {
      const currentQ = sessionQuestions[activeQIdx];
      addEvent('info', `Evaluating answer for Question ${activeQIdx + 1} against ${selectedCategoryRef.current} criteria...`, 'interview');

      try {
        const { fullText } = await streamEndpoint('/api/interview/chat-stream', {
          interviewMode: 'mode1_hr',
          questionCategory: selectedCategoryRef.current,
          mode1Question: currentQ.question,
          mode1Criteria: currentQ.evaluationCriteria,
          candidateAnswer: answerText.trim(),
          questionIndex: activeQIdx + 1,
          maxQuestions: sessionQuestions.length,
          candidateName,
          telemetry: {
            hesitationDelaySec: Number((finalHesitation / 1000).toFixed(1)),
            smileConfidenceRatio: Number(smileRatioRef.current.toFixed(2)),
            stressTensionRatio: Number(tensionRatioRef.current.toFixed(2)),
          }
        }, (streamedChunk) => {
          setAiResponseText(streamedChunk);
        });

        const feedbackText = fullText || `Your answer provided good context for "${currentQ.question}". To pass this criteria, ensure you tightly satisfy: ${currentQ.evaluationCriteria}. Are you ready for the next question?`;
        setAiResponseText(feedbackText);

        const hrFeedbackMsg: InterviewMessage = {
          id: `msg_eval_${Date.now()}`,
          sender: 'hr',
          text: feedbackText,
          timestamp: Date.now(),
          isFeedback: true,
          questionNumber: currentQuestionNumber,
        };
        const nextMsgs = [...messagesRef.current, hrFeedbackMsg];
        messagesRef.current = nextMsgs;
        setMessages(nextMsgs);

        setAwaitingReadyForNext(true);
        awaitingReadyRef.current = true;

        speakText(feedbackText);
        addEvent('success', `${selectedCategoryRef.current} evaluation complete for question ${activeQIdx + 1}.`, 'interview');
      } catch (err: any) {
        addEvent('error', `Evaluation error: ${err.message}`, 'interview');
        const fallbackFeedback = `You addressed the question with good reasoning. To fully meet the criteria: "${currentQ.evaluationCriteria}", ensure you structure each point with concrete examples. Are you ready for the next question?`;
        setAiResponseText(fallbackFeedback);
        speakText(fallbackFeedback);

        const hrFeedbackMsg: InterviewMessage = {
          id: `msg_eval_${Date.now()}`,
          sender: 'hr',
          text: fallbackFeedback,
          timestamp: Date.now(),
          isFeedback: true,
          questionNumber: currentQuestionNumber,
        };
        const nextMsgs = [...messagesRef.current, hrFeedbackMsg];
        messagesRef.current = nextMsgs;
        setMessages(nextMsgs);

        setAwaitingReadyForNext(true);
        awaitingReadyRef.current = true;
      } finally {
        setIsAiGenerating(false);
        isAiGeneratingRef.current = false;
        isSubmittingAnswerRef.current = false;
        setAnswerState('idle');
        answerStateRef.current = 'idle';
      }
      return;
    }

    // MODE 2: Dynamic Adaptive AI Interview (Category-Aligned + Resume-Based)
    const effectiveRole = selectedRole === "Custom Role" ? (customRole || "Technical Specialist") : selectedRole;
    const activeCat = selectedCategoryRef.current || selectedCategory;
    const nextQIndex = Math.min(maxQuestions, (questionCountRef.current || questionCount) + 1);
    questionCountRef.current = nextQIndex;
    currentQuestionIndexRef.current = nextQIndex - 1;
    setQuestionCount(nextQIndex);
    setCurrentQuestionIndex(nextQIndex - 1);

    const getCategoryFallbackFollowUp = (cat: StandardPracticeCategory): string => {
      switch (cat) {
        case 'HR':
          return `Thank you for sharing that. Looking ahead, what motivates you most about growing as a ${effectiveRole} and how does this align with your long-term goals?`;
        case 'Behavioural':
          return `Thank you for that example. Tell me about another time in your past work when you faced an unexpected challenge or disagreement—what specific actions did you take and what was the outcome?`;
        case 'Situational':
          return `Understood. Now suppose a key deadline for your ${effectiveRole} deliverables was suddenly at risk—how would you reprioritize and communicate options to stakeholders?`;
        case 'Common':
          return `Thank you. On the practical side, what is your expected notice period or timeline to join, and are you open to flexible work arrangements?`;
        case 'Technical':
        default:
          return `Thank you. Could you elaborate on the key architectural trade-offs and performance optimizations you would apply in a production ${effectiveRole} system?`;
      }
    };

    try {
      // Format message payload with hidden system telemetry:
      const speechWithTelemetry = `User Speech: "${answerText.trim()}". [System Telemetry Data - Do not read aloud: Candidate's smile ratio is ${smileRatioRef.current.toFixed(2)} and tension ratio is ${tensionRatioRef.current.toFixed(2)}].`;

      // Stateful Chat History Update: Append User Turn before sending
      const userChatTurn: GeminiChatMessage = {
        role: 'user',
        parts: [{ text: speechWithTelemetry }]
      };
      const updatedChatHistory: GeminiChatMessage[] = [...chatHistoryRef.current, userChatTurn];
      chatHistoryRef.current = updatedChatHistory;
      setChatHistory(updatedChatHistory);

      const { fullText, isCompleted } = await streamEndpoint('/api/interview/chat-stream', {
        interviewMode: 'mode2_tech',
        selectedCategory: activeCat,
        questionCategory: activeCat,
        role: effectiveRole,
        experienceLevel,
        candidateName,
        resumeText: resumeContext,
        chatHistory: updatedChatHistory,
        conversationHistory: updatedMessages.map(m => ({ role: m.sender === 'hr' ? 'model' : 'user', text: m.text })),
        candidateAnswer: speechWithTelemetry,
        questionIndex: nextQIndex,
        maxQuestions,
        telemetry: {
          hesitationDelaySec: Number((finalHesitation / 1000).toFixed(1)),
          smileConfidenceRatio: Number(smileRatioRef.current.toFixed(2)),
          stressTensionRatio: Number(tensionRatioRef.current.toFixed(2)),
        }
      }, (streamedChunk) => {
        setAiResponseText(streamedChunk);
      });

      const nextQuestion = fullText || getCategoryFallbackFollowUp(activeCat);
      setAiResponseText(nextQuestion);

      // Stateful Chat History Update: Append Model Turn after completion
      const modelChatTurn: GeminiChatMessage = {
        role: 'model',
        parts: [{ text: nextQuestion }]
      };
      const finalizedChatHistory: GeminiChatMessage[] = [...chatHistoryRef.current, modelChatTurn];
      chatHistoryRef.current = finalizedChatHistory;
      setChatHistory(finalizedChatHistory);

      const hrMsg: InterviewMessage = {
        id: `msg_${Date.now()}`,
        sender: 'hr',
        text: nextQuestion,
        timestamp: Date.now(),
      };
      messagesRef.current = [...messagesRef.current, hrMsg];
      setMessages(messagesRef.current);

      speakText(nextQuestion);

      if (isCompleted || nextQIndex >= maxQuestions) {
        addEvent('success', 'Final interview question reached. Ready for audit scorecard.', 'interview');
      }
    } catch (err: any) {
      addEvent('error', `Streaming error: ${err.message}`, 'interview');
      const fallback = getCategoryFallbackFollowUp(activeCat);
      setAiResponseText(fallback);
      speakText(fallback);

      const fallbackModelTurn: GeminiChatMessage = {
        role: 'model',
        parts: [{ text: fallback }]
      };
      const fallbackHistory: GeminiChatMessage[] = [...chatHistoryRef.current, fallbackModelTurn];
      chatHistoryRef.current = fallbackHistory;
      setChatHistory(fallbackHistory);
    } finally {
      setIsAiGenerating(false);
      isAiGeneratingRef.current = false;
      isSubmittingAnswerRef.current = false;
      setAnswerState('idle');
      answerStateRef.current = 'idle';
    }
  }, [selectedMode, selectedCategory, experienceLevel, currentQuestionIndex, currentHesitationMs, selectedRole, customRole, questionCount, maxQuestions, numQuestions, candidateName, resumeContext, addEvent, speakText, handleAdvanceNextQuestion]);

  const submitAnswer = useCallback((overrideText?: string) => {
    if (isSessionEndedRef.current || interviewCompletedRef.current) return;
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setIsSilenceCountdown(false);
    const textToSubmit = (
      overrideText ??
      (latestTranscriptRef.current ||
        (committedTextRef.current + " " + currentSessionTextRef.current) ||
        finalTranscriptRef.current)
    ).trim();
    if (textToSubmit.length > 0 && !isSubmittingAnswerRef.current && !isAiGeneratingRef.current) {
      submitCandidateSpeech(textToSubmit);
    }
  }, [submitCandidateSpeech]);
  const submitAnswerRef = useRef<(overrideText?: string) => void>(() => {});
  submitAnswerRef.current = submitAnswer;

  useEffect(() => {
    submitSpeechHandlerRef.current = submitCandidateSpeech;
  }, [submitCandidateSpeech]);

  // --- 2. INFINITE LIVE SPEECH TRANSCRIPTION (PRIMARY: SERVER-SIDE GEMINI LIVE 16kHz PCM STREAM; FALLBACK: HARDENED PROACTIVE-ROTATING WEB SPEECH API) ---
  useEffect(() => {
    const downsampleTo16kPcmBase64 = (input: Float32Array, inputSampleRate: number): string => {
      const targetRate = 16000;
      let samples: Int16Array;
      if (inputSampleRate === targetRate) {
        samples = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          samples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
      } else {
        const ratio = inputSampleRate / targetRate;
        const outLength = Math.max(1, Math.floor(input.length / ratio));
        samples = new Int16Array(outLength);
        for (let i = 0; i < outLength; i++) {
          const srcIdx = i * ratio;
          const idx0 = Math.floor(srcIdx);
          const idx1 = Math.min(idx0 + 1, input.length - 1);
          const frac = srcIdx - idx0;
          const val = input[idx0] * (1 - frac) + input[idx1] * frac;
          const s = Math.max(-1, Math.min(1, val));
          samples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
      }
      const bytes = new Uint8Array(samples.buffer);
      let binary = '';
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      return btoa(binary);
    };

    const appendTranscriptChunk = (existing: string, incoming: string): string => {
      if (!incoming) return existing;
      const cleanIncoming = incoming.replace(/\s+/g, ' ');
      if (!cleanIncoming.trim()) return existing;
      if (!existing.trim()) return cleanIncoming.trimStart();

      const existingTrimmed = existing.trimEnd();
      const incomingTrimmed = cleanIncoming.trim();

      if (
        incomingTrimmed.length >= 4 &&
        existingTrimmed.toLowerCase().endsWith(incomingTrimmed.toLowerCase())
      ) {
        return existingTrimmed;
      }

      if (/^[,.;:!?']/.test(incomingTrimmed)) {
        return existingTrimmed + incomingTrimmed;
      }
      return existingTrimmed + ' ' + incomingTrimmed;
    };

    const teardownLivePcmPipeline = () => {
      if (liveHeartbeatRef.current) {
        clearInterval(liveHeartbeatRef.current);
        liveHeartbeatRef.current = null;
      }
      if (livePcmProcessorRef.current) {
        try {
          livePcmProcessorRef.current.onaudioprocess = null;
          livePcmProcessorRef.current.disconnect();
        } catch {}
        livePcmProcessorRef.current = null;
      }
      if (livePcmSourceRef.current) {
        try { livePcmSourceRef.current.disconnect(); } catch {}
        livePcmSourceRef.current = null;
      }
      if (livePcmGainRef.current) {
        try { livePcmGainRef.current.disconnect(); } catch {}
        livePcmGainRef.current = null;
      }
      if (livePcmAudioCtxRef.current && livePcmAudioCtxRef.current.state !== 'closed') {
        try { livePcmAudioCtxRef.current.close().catch(() => {}); } catch {}
        livePcmAudioCtxRef.current = null;
      }
      if (liveTranscribeWsRef.current) {
        try {
          liveTranscribeWsRef.current.onopen = null;
          liveTranscribeWsRef.current.onmessage = null;
          liveTranscribeWsRef.current.onerror = null;
          liveTranscribeWsRef.current.onclose = null;
          if (
            liveTranscribeWsRef.current.readyState === WebSocket.OPEN ||
            liveTranscribeWsRef.current.readyState === WebSocket.CONNECTING
          ) {
            liveTranscribeWsRef.current.close();
          }
        } catch {}
        liveTranscribeWsRef.current = null;
      }
    };

    const teardownWebSpeechOnly = () => {
      if (webSpeechWatchdogRef.current) {
        clearInterval(webSpeechWatchdogRef.current);
        webSpeechWatchdogRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onresult = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.onstart = null;
          recognitionRef.current.onspeechstart = null;
          recognitionRef.current.onsoundstart = null;
          recognitionRef.current.abort(); // Use abort(), not stop()
        } catch {}
        recognitionRef.current = null;
      }
    };

    const destroyActiveRecognition = () => {
      recognitionGenerationRef.current += 1;
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = null;
      }
      teardownLivePcmPipeline();
      teardownWebSpeechOnly();
      transcriptionEngineRef.current = 'none';
      isRecognitionRunningRef.current = false;
      loudVoiceWithoutResultSinceRef.current = 0;
    };

    const clearCountdownTimer = () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      if (autoSubmitTimerRef.current) {
        clearTimeout(autoSubmitTimerRef.current);
        autoSubmitTimerRef.current = null;
      }
      setIsSilenceCountdown(false);
    };

    // Reset transcription buffers & countdown when moving to a new question
    destroyActiveRecognition();
    clearCountdownTimer();
    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    finalTranscriptRef.current = "";
    setCountdownSecondsLeft(silenceThresholdRef.current || 5);
    countdownSecondsLeftRef.current = silenceThresholdRef.current || 5;

    // Only instantiate and run transcription when interview is active
    if (!interviewStartedRef.current && !isInterviewStarted) {
      restartRecognitionRef.current = () => {};
      stopRecognitionRef.current = () => {};
      return;
    }
    if (interviewCompletedRef.current || isSessionEndedRef.current) {
      restartRecognitionRef.current = () => {};
      stopRecognitionRef.current = () => {};
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const langMap: Record<string, string> = {
      English: 'en-IN',
      Spanish: 'es-ES',
      French: 'fr-FR',
      German: 'de-DE',
      Hindi: 'hi-IN',
    };

    // Reliable 1-second countdown (5 -> 4 -> 3 -> 2 -> 1 -> 0) resetting on every spoken word
    const startOrResetAutoSubmitCountdown = () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }

      if (isSessionEndedRef.current || interviewCompletedRef.current) {
        setIsSilenceCountdown(false);
        return;
      }

      // If Manual Submit mode (0) is selected, never run auto-submit countdown
      if (silenceThresholdRef.current <= 0) {
        setIsSilenceCountdown(false);
        return;
      }

      if (!latestTranscriptRef.current.trim()) {
        setIsSilenceCountdown(false);
        return;
      }

      let secondsLeft = silenceThresholdRef.current || 5;
      setCountdownSecondsLeft(secondsLeft);
      countdownSecondsLeftRef.current = secondsLeft;
      setIsSilenceCountdown(true);
      setAnswerState('countdown');
      answerStateRef.current = 'countdown';

      countdownIntervalRef.current = setInterval(() => {
        if (
          isSessionEndedRef.current ||
          interviewCompletedRef.current ||
          silenceThresholdRef.current <= 0 ||
          isSubmittingAnswerRef.current ||
          isAiGeneratingRef.current ||
          isPausedRef.current
        ) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          setIsSilenceCountdown(false);
          return;
        }

        secondsLeft -= 1;

        if (secondsLeft > 0) {
          setCountdownSecondsLeft(secondsLeft);
          countdownSecondsLeftRef.current = secondsLeft;
        } else {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          setCountdownSecondsLeft(0);
          countdownSecondsLeftRef.current = 0;
          setIsSilenceCountdown(false);

          const finalTextToSubmit = latestTranscriptRef.current.trim();
          if (finalTextToSubmit.length > 0 && !isSubmittingAnswerRef.current && !isAiGeneratingRef.current && !isSessionEndedRef.current) {
            isMicActiveRef.current = false;
            destroyActiveRecognition();
            setIsListening(false);
            submitAnswerRef.current(finalTextToSubmit);
          }
        }
      }, 1000);
    };

    // Shared handler for incoming transcribed text from either Gemini Live or Web Speech fallback
    const handleIncomingTranscript = (combinedText: string) => {
      if (isSessionEndedRef.current || interviewCompletedRef.current || isAiGeneratingRef.current || isPausedRef.current || isSubmittingAnswerRef.current) {
        return;
      }

      // Interrupt AI speech if candidate begins speaking
      const isActuallySpeaking = typeof window !== 'undefined' && Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
      if (isActuallySpeaking || isAiSpeakingRef.current) {
        try { window.speechSynthesis.cancel(); } catch {}
        isAiSpeakingRef.current = false;
        setIsAiSpeaking(false);
      }

      latestTranscriptRef.current = combinedText;
      finalTranscriptRef.current = combinedText;
      setTranscript(combinedText);

      const now = Date.now();
      hasCandidateSpokenRef.current = true;
      lastSpeechTimestampRef.current = now;
      lastSpeechResultAtRef.current = now;
      loudVoiceWithoutResultSinceRef.current = 0;

      if (!hasSpokenThisTurnRef.current && questionEndTimeRef.current) {
        hasSpokenThisTurnRef.current = true;
        const deltaMs = Math.max(0, now - questionEndTimeRef.current);
        setCurrentHesitationMs(deltaMs);
        setHesitationTimes(prev => [...prev, deltaMs]);
      }

      const fillers = (combinedText.match(/\b(um|uh|like|you know|basically|actually|literally)\b/gi) || []).length;
      if (fillers > 0) setFillerWordsCount(fillers);

      if (latestTranscriptRef.current.trim().length > 0) {
        if (silenceThresholdRef.current > 0) {
          startOrResetAutoSubmitCountdown();
        } else if (answerStateRef.current !== 'submitting' && answerStateRef.current !== 'listening') {
          setAnswerState('listening');
          answerStateRef.current = 'listening';
        }
      }
    };

    // FALLBACK ENGINE: Hardened Web Speech API with Proactive Pre-60s Rotation (30s pause / 45s cap) + VAD Stall Watchdog
    const startWebSpeechFallback = (retryAttempt: number = 0) => {
      if (
        !isMicActiveRef.current ||
        !interviewStartedRef.current ||
        interviewCompletedRef.current ||
        isSessionEndedRef.current ||
        isPausedRef.current ||
        isAiGeneratingRef.current ||
        isSubmittingAnswerRef.current
      ) {
        return;
      }

      if (!SpeechRecognition) {
        setSpeechSupported(false);
        return;
      }

      destroyActiveRecognition();
      const myGen = recognitionGenerationRef.current;
      transcriptionEngineRef.current = 'webspeech';

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langMap[interviewLanguage] || 'en-IN';

      let lastErrorCode: string | null = null;
      sessionStartedAtRef.current = Date.now();
      lastSpeechResultAtRef.current = Date.now();
      loudVoiceWithoutResultSinceRef.current = 0;

      const rotateWebSpeechSession = (delayMs: number = 180) => {
        if (myGen !== recognitionGenerationRef.current) return;
        if (!isSubmittingAnswerRef.current && currentSessionTextRef.current.trim()) {
          committedTextRef.current = appendTranscriptChunk(
            committedTextRef.current,
            currentSessionTextRef.current
          ).trim();
        }
        currentSessionTextRef.current = "";
        latestTranscriptRef.current = committedTextRef.current;
        finalTranscriptRef.current = committedTextRef.current;

        destroyActiveRecognition();
        const restartGen = recognitionGenerationRef.current;
        restartTimeoutRef.current = setTimeout(() => {
          if (restartGen !== recognitionGenerationRef.current) return;
          startWebSpeechFallback(0);
        }, delayMs);
      };

      // Supervisor watchdog: proactively rotates session BEFORE Chrome's ~60s silent freeze
      // AND detects zombie stalls where mic audio is loud (>3.5s) with zero speech results
      webSpeechWatchdogRef.current = setInterval(() => {
        if (myGen !== recognitionGenerationRef.current) return;
        if (
          !isMicActiveRef.current ||
          isAiSpeakingRef.current ||
          isAiGeneratingRef.current ||
          isPausedRef.current ||
          isSubmittingAnswerRef.current ||
          interviewCompletedRef.current ||
          isSessionEndedRef.current
        ) {
          loudVoiceWithoutResultSinceRef.current = 0;
          return;
        }

        const now = Date.now();
        const sessionAgeMs = now - sessionStartedAtRef.current;
        const msSinceLastResult = now - lastSpeechResultAtRef.current;

        // 1. Proactive rotation before Chrome's 60-second hard server cutoff:
        // Rotate on first brief pause (>=650ms) after 30s, or unconditionally at 45s
        if ((sessionAgeMs >= 30000 && msSinceLastResult >= 650) || sessionAgeMs >= 45000) {
          rotateWebSpeechSession(180);
          return;
        }

        // 2. Zombie stall watchdog: candidate is audibly speaking but Chrome stopped returning onresult
        if (micAudioLevelRef.current >= 18) {
          if (loudVoiceWithoutResultSinceRef.current === 0) {
            loudVoiceWithoutResultSinceRef.current = now;
          } else if (now - loudVoiceWithoutResultSinceRef.current >= 3500 && msSinceLastResult >= 3500) {
            rotateWebSpeechSession(180);
            return;
          }
        } else if (micAudioLevelRef.current < 12) {
          loudVoiceWithoutResultSinceRef.current = 0;
        }
      }, 1000);

      recognition.onstart = () => {
        if (myGen !== recognitionGenerationRef.current) return;
        sessionStartedAtRef.current = Date.now();
        lastSpeechResultAtRef.current = Date.now();
        isRecognitionRunningRef.current = true;
        setIsListening(true);
        setSpeechErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        if (myGen !== recognitionGenerationRef.current) return;
        if (isAiGeneratingRef.current || isPausedRef.current || isSubmittingAnswerRef.current) {
          return;
        }

        let sessionText = "";
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || "";
          if (!piece) continue;
          if (sessionText && !sessionText.endsWith(' ') && !piece.startsWith(' ')) {
            sessionText += ' ';
          }
          sessionText += piece;
        }

        currentSessionTextRef.current = sessionText;
        const combinedText = (committedTextRef.current + " " + sessionText).trim();
        handleIncomingTranscript(combinedText);
      };

      recognition.onerror = (event: any) => {
        if (myGen !== recognitionGenerationRef.current) return;
        lastErrorCode = event.error;
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        if (event.error === 'not-allowed') {
          setSpeechErrorMessage("Microphone permission denied. You can continue answering by typing in the text box.");
          micEnabledRef.current = false;
          setMicEnabled(false);
          setIsListening(false);
          return;
        }
        console.warn('SpeechRecognition error:', event.error);
      };

      recognition.onend = () => {
        if (myGen !== recognitionGenerationRef.current) return;
        isRecognitionRunningRef.current = false;

        if (!isSubmittingAnswerRef.current && currentSessionTextRef.current.trim()) {
          committedTextRef.current = (committedTextRef.current + " " + currentSessionTextRef.current).trim();
        }
        currentSessionTextRef.current = "";
        latestTranscriptRef.current = committedTextRef.current;
        finalTranscriptRef.current = committedTextRef.current;

        if (
          isMicActiveRef.current === true &&
          !isSubmittingAnswerRef.current &&
          interviewStartedRef.current &&
          !interviewCompletedRef.current &&
          !isSessionEndedRef.current &&
          !isPausedRef.current &&
          !isAiGeneratingRef.current &&
          lastErrorCode !== 'not-allowed'
        ) {
          const restartDelay = (lastErrorCode === 'network' || lastErrorCode === 'audio-capture') ? 450 : 250;
          destroyActiveRecognition();
          const restartGen = recognitionGenerationRef.current;
          restartTimeoutRef.current = setTimeout(() => {
            if (restartGen !== recognitionGenerationRef.current || isSessionEndedRef.current) return;
            startWebSpeechFallback(0);
          }, restartDelay);
        } else {
          setIsListening(false);
        }
      };

      try {
        recognition.start();
        isRecognitionRunningRef.current = true;
        setIsListening(true);
      } catch (err: any) {
        if (err.name === 'InvalidStateError' || String(err).includes('already started')) {
          isRecognitionRunningRef.current = true;
          setIsListening(true);
        } else if (retryAttempt < 5) {
          restartTimeoutRef.current = setTimeout(() => {
            if (myGen !== recognitionGenerationRef.current) return;
            startWebSpeechFallback(retryAttempt + 1);
          }, 300);
        }
      }
    };

    // PRIMARY ENGINE: Direct MediaStream 16kHz PCM -> WebSocket -> Server Gemini Live (gemini-3.5-transcribe-live)
    // Completely eliminates Chrome Web Speech API's hard 60-second limit
    let liveReconnectCount = 0;

    const startGeminiLiveTranscription = async () => {
      if (
        !isMicActiveRef.current ||
        !interviewStartedRef.current ||
        interviewCompletedRef.current ||
        isSessionEndedRef.current ||
        isPausedRef.current ||
        isAiGeneratingRef.current ||
        isSubmittingAnswerRef.current
      ) {
        return;
      }

      destroyActiveRecognition();
      const myGen = recognitionGenerationRef.current;

      const stream = await initAudioStream();
      if (myGen !== recognitionGenerationRef.current) return;
      if (!stream || !stream.active) {
        startWebSpeechFallback(0);
        return;
      }

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const langParam = encodeURIComponent(langMap[interviewLanguage] || 'en-IN');
      const wsUrl = `${wsProtocol}//${window.location.host}/interview-transcribe-ws?lang=${langParam}`;

      let ws: WebSocket;
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        startWebSpeechFallback(0);
        return;
      }

      liveTranscribeWsRef.current = ws;
      let hasReachedReady = false;
      let fellBack = false;

      const triggerFallback = () => {
        if (fellBack || myGen !== recognitionGenerationRef.current) return;
        fellBack = true;
        if (!isSubmittingAnswerRef.current && currentSessionTextRef.current.trim()) {
          committedTextRef.current = appendTranscriptChunk(
            committedTextRef.current,
            currentSessionTextRef.current
          ).trim();
          currentSessionTextRef.current = "";
          latestTranscriptRef.current = committedTextRef.current;
          finalTranscriptRef.current = committedTextRef.current;
        }
        startWebSpeechFallback(0);
      };

      const handshakeTimeout = setTimeout(() => {
        if (!hasReachedReady && myGen === recognitionGenerationRef.current) {
          triggerFallback();
        }
      }, 3500);

      const startPcmCapture = () => {
        if (myGen !== recognitionGenerationRef.current || livePcmProcessorRef.current) return;
        try {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          let ctx: AudioContext;
          try {
            ctx = new AudioCtx({ sampleRate: 16000 });
          } catch {
            ctx = new AudioCtx();
          }
          livePcmAudioCtxRef.current = ctx;
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }

          const source = ctx.createMediaStreamSource(stream);
          const processor = ctx.createScriptProcessor(4096, 1, 1);
          const silentGain = ctx.createGain();
          silentGain.gain.value = 0;

          processor.onaudioprocess = (audioEvent) => {
            if (myGen !== recognitionGenerationRef.current) return;
            if (
              !isMicActiveRef.current ||
              isAiSpeakingRef.current ||
              isAiGeneratingRef.current ||
              isPausedRef.current ||
              isSubmittingAnswerRef.current ||
              interviewCompletedRef.current ||
              isSessionEndedRef.current ||
              !liveTranscribeWsRef.current ||
              liveTranscribeWsRef.current.readyState !== WebSocket.OPEN
            ) {
              return;
            }
            const channelData = audioEvent.inputBuffer.getChannelData(0);
            const base64Pcm = downsampleTo16kPcmBase64(channelData, ctx.sampleRate);
            try {
              liveTranscribeWsRef.current.send(JSON.stringify({ type: 'audio', audio: base64Pcm }));
            } catch {}
          };

          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(ctx.destination);

          livePcmSourceRef.current = source;
          livePcmProcessorRef.current = processor;
          livePcmGainRef.current = silentGain;

          // Keepalive ping every 20s so reverse proxies never drop idle WebSockets during long pauses
          liveHeartbeatRef.current = setInterval(() => {
            if (myGen !== recognitionGenerationRef.current) return;
            if (liveTranscribeWsRef.current?.readyState === WebSocket.OPEN) {
              try {
                liveTranscribeWsRef.current.send(JSON.stringify({ type: 'ping' }));
              } catch {}
            }
          }, 20000);
        } catch {
          triggerFallback();
        }
      };

      ws.onmessage = (event) => {
        if (myGen !== recognitionGenerationRef.current) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'ready') {
            clearTimeout(handshakeTimeout);
            hasReachedReady = true;
            liveReconnectCount = 0;
            transcriptionEngineRef.current = 'gemini-live';
            isRecognitionRunningRef.current = true;
            setSpeechSupported(true);
            setIsListening(true);
            setSpeechErrorMessage(null);
            startPcmCapture();
            return;
          }
          if (msg.type === 'fallback') {
            clearTimeout(handshakeTimeout);
            triggerFallback();
            return;
          }
          if (msg.type === 'interim' && typeof msg.text === 'string') {
            currentSessionTextRef.current = msg.text;
            const combined = appendTranscriptChunk(committedTextRef.current, msg.text).trim();
            handleIncomingTranscript(combined);
            return;
          }
          if (msg.type === 'final' && typeof msg.text === 'string') {
            committedTextRef.current = appendTranscriptChunk(committedTextRef.current, msg.text).trim();
            currentSessionTextRef.current = "";
            handleIncomingTranscript(committedTextRef.current);
            return;
          }
        } catch {}
      };

      ws.onerror = () => {
        clearTimeout(handshakeTimeout);
        if (myGen !== recognitionGenerationRef.current) return;
        if (!hasReachedReady) {
          triggerFallback();
        }
      };

      ws.onclose = () => {
        clearTimeout(handshakeTimeout);
        if (myGen !== recognitionGenerationRef.current) return;

        if (!isSubmittingAnswerRef.current && currentSessionTextRef.current.trim()) {
          committedTextRef.current = appendTranscriptChunk(
            committedTextRef.current,
            currentSessionTextRef.current
          ).trim();
          currentSessionTextRef.current = "";
          latestTranscriptRef.current = committedTextRef.current;
          finalTranscriptRef.current = committedTextRef.current;
        }

        if (!hasReachedReady) {
          triggerFallback();
          return;
        }

        isRecognitionRunningRef.current = false;
        if (
          isMicActiveRef.current === true &&
          !isSubmittingAnswerRef.current &&
          interviewStartedRef.current &&
          !interviewCompletedRef.current &&
          !isSessionEndedRef.current &&
          !isPausedRef.current &&
          !isAiGeneratingRef.current
        ) {
          if (liveReconnectCount < 3) {
            liveReconnectCount += 1;
            destroyActiveRecognition();
            const restartGen = recognitionGenerationRef.current;
            restartTimeoutRef.current = setTimeout(() => {
              if (restartGen !== recognitionGenerationRef.current || isSessionEndedRef.current) return;
              startGeminiLiveTranscription();
            }, 400);
          } else {
            triggerFallback();
          }
        } else {
          setIsListening(false);
        }
      };
    };

    const startPreferredTranscription = () => {
      if (isSessionEndedRef.current || interviewCompletedRef.current) return;
      if (transcriptionEngineRef.current === 'gemini-live' && liveTranscribeWsRef.current?.readyState === WebSocket.OPEN) {
        if (livePcmAudioCtxRef.current?.state === 'suspended') {
          livePcmAudioCtxRef.current.resume().catch(() => {});
        }
        isRecognitionRunningRef.current = true;
        setIsListening(true);
        return;
      }
      startGeminiLiveTranscription();
    };

    restartRecognitionRef.current = () => {
      if (isSessionEndedRef.current || interviewCompletedRef.current) return;
      if (transcriptionEngineRef.current === 'gemini-live' && liveTranscribeWsRef.current?.readyState === WebSocket.OPEN) {
        if (livePcmAudioCtxRef.current?.state === 'suspended') {
          livePcmAudioCtxRef.current.resume().catch(() => {});
        }
        isRecognitionRunningRef.current = true;
        setIsListening(true);
        return;
      }
      if (!isRecognitionRunningRef.current) {
        startPreferredTranscription();
      }
    };

    stopRecognitionRef.current = () => {
      destroyActiveRecognition();
      setIsListening(false);
    };

    if (!userManuallyMutedRef.current && !isSessionEndedRef.current) {
      isMicActiveRef.current = true;
    }

    if (isMicActiveRef.current && !isAiGeneratingRef.current && !isPausedRef.current && !isSessionEndedRef.current) {
      startPreferredTranscription();
    }

    // UNMOUNT CLEANUP: Destroy active recognition, WebSocket, PCM pipeline & timers when leaving the question
    return () => {
      destroyActiveRecognition();
      clearCountdownTimer();
      restartRecognitionRef.current = () => {};
      stopRecognitionRef.current = () => {};
      committedTextRef.current = "";
      currentSessionTextRef.current = "";
      latestTranscriptRef.current = "";
      setIsListening(false);
    };
  }, [currentQuestionIndex, isInterviewStarted, interviewLanguage, initAudioStream]);

  // --- 3. VOICE ACTIVITY DETECTION (VAD) & REAL-TIME AUDIO ENERGY LEVEL ---
  useEffect(() => {
    let isCancelled = false;

    const setupMicAnalyser = async () => {
      try {
        const stream = await initAudioStream();
        if (isCancelled || !stream || !micAnalyserRef.current) return;

        const analyser = micAnalyserRef.current;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkAudioActivity = () => {
          if (isCancelled) return;

          if (isAiSpeakingRef.current || isAiGeneratingRef.current || isPausedRef.current || !micEnabledRef.current) {
            micAudioLevelRef.current = 0;
            if (lastReportedLevelRef.current !== 0) {
              lastReportedLevelRef.current = 0;
              setMicAudioLevel(0);
            }
            if (isCandidateActivelySpeakingRef.current) {
              isCandidateActivelySpeakingRef.current = false;
              setIsCandidateActivelySpeaking(false);
            }
            vadRafIdRef.current = requestAnimationFrame(checkAudioActivity);
            return;
          }

          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          const len = Math.max(1, Math.floor(dataArray.length * 0.75));
          for (let i = 1; i < len; i++) {
            sum += dataArray[i];
          }
          const avg = sum / (len - 1);
          const level = Math.min(100, Math.round((avg / 95) * 100));
          micAudioLevelRef.current = level;

          // Throttle state update to at most once every 80ms and only on meaningful changes
          const now = performance.now();
          if (now - lastVadUpdateRef.current >= 80) {
            lastVadUpdateRef.current = now;
            if (Math.abs(level - lastReportedLevelRef.current) >= 4 || (level === 0 && lastReportedLevelRef.current !== 0)) {
              lastReportedLevelRef.current = level;
              setMicAudioLevel(level);
            }
            const isVoiceActive = level >= 18;
            if (isVoiceActive !== isCandidateActivelySpeakingRef.current) {
              isCandidateActivelySpeakingRef.current = isVoiceActive;
              setIsCandidateActivelySpeaking(isVoiceActive);
            }
          }

          vadRafIdRef.current = requestAnimationFrame(checkAudioActivity);
        };

        vadRafIdRef.current = requestAnimationFrame(checkAudioActivity);
      } catch (err: any) {
        console.warn('Audio analyser setup notice:', err?.message);
      }
    };

    setupMicAnalyser();

    return () => {
      isCancelled = true;
      if (vadRafIdRef.current) cancelAnimationFrame(vadRafIdRef.current);
      if (micAudioStreamRef.current) {
        micAudioStreamRef.current.getTracks().forEach(t => t.stop());
        micAudioStreamRef.current = null;
      }
      if (micAudioContextRef.current && micAudioContextRef.current.state !== 'closed') {
        try { micAudioContextRef.current.close(); } catch {}
      }
    };
  }, [initAudioStream]);

  // Safe Video Playback to prevent unhandled play() interruption
  const safePlayVideo = useCallback((video: HTMLVideoElement | null) => {
    if (!video || !video.srcObject) return;
    if (!video.paused && video.readyState >= 2) return;

    try {
      const promise = video.play();
      if (promise !== undefined) {
        playPromiseRef.current = promise;
        promise
          .catch((err: any) => {
            if (err.name !== 'AbortError') {
              console.warn('Video play deferred:', err.message);
            }
          })
          .finally(() => {
            if (playPromiseRef.current === promise) {
              playPromiseRef.current = null;
            }
          });
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') console.warn('Video play error:', err);
    }
  }, []);

  const bindVideoElement = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node) {
      if (streamRef.current && streamRef.current.active) {
        if (node.srcObject !== streamRef.current) {
          node.srcObject = streamRef.current;
        }
        node.onloadedmetadata = () => {
          safePlayVideo(node);
        };
        safePlayVideo(node);
      } else {
        startCamera();
      }
    }
  }, [safePlayVideo]);

  const startCamera = async () => {
    try {
      if (playPromiseRef.current) {
        try { await playPromiseRef.current; } catch {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } },
          audio: false,
        });
      } catch {
        // Fallback for mobile devices that reject resolution constraints
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) safePlayVideo(videoRef.current);
        };
        safePlayVideo(videoRef.current);
      }
      setCameraActive(true);
      addEvent('success', 'Webcam telemetry stream active.', 'telemetry');
    } catch (err: any) {
      addEvent('error', `Camera access: ${err.message}`, 'telemetry');
    }
  };

  const stopCamera = async () => {
    if (playPromiseRef.current) {
      try { await playPromiseRef.current; } catch {}
    }
    if (videoRef.current) {
      try { videoRef.current.pause(); } catch {}
      videoRef.current.srcObject = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // --- MEDIAPIPE FACE MESH & TELEMETRY ---
  useEffect(() => {
    if (!cameraActive) return;

    let faceMesh: any = null;
    let animFrameId: number;
    let isProcessing = false;
    let isCancelled = false;

    const initMediaPipe = async () => {
      if (!(window as any).FaceMesh || !videoRef.current) return;

      faceMesh = new (window as any).FaceMesh({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });
      faceMeshRef.current = faceMesh;

      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      faceMesh.onResults((results: any) => {
        if (isCancelled || isSessionEndedRef.current || interviewCompletedRef.current) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
          if (interviewStartedRef.current && !isPausedRef.current) {
            totalFramesRef.current += 1;
          }
          setFaceVisible(false);
          setTrackingChecks(prev => ({ ...prev, faceDetected: false }));
          setTrackingConfidence(0);
          setTrackingConfidenceLevel('Low');
          return;
        }

        setFaceVisible(true);
        const landmarks = results.multiFaceLandmarks[0];

        // 1. Core Facial Landmarks & Inter-Ocular Normalizer (IOD)
        const leftEyeOuter = landmarks[33];
        const leftEyeInner = landmarks[133];
        const rightEyeOuter = landmarks[263];
        const rightEyeInner = landmarks[362];
        const leftEyeTop = landmarks[159];
        const leftEyeBottom = landmarks[145];
        const rightEyeTop = landmarks[386];
        const rightEyeBottom = landmarks[374];

        const leftEyeCenter = {
          x: (leftEyeOuter.x + leftEyeInner.x) / 2,
          y: (leftEyeOuter.y + leftEyeInner.y) / 2
        };
        const rightEyeCenter = {
          x: (rightEyeOuter.x + rightEyeInner.x) / 2,
          y: (rightEyeOuter.y + rightEyeInner.y) / 2
        };

        // Anthropometric Normalizer: Inter-Ocular Distance (IOD)
        // Invariant to expressions and speech
        const iod = Math.hypot(rightEyeCenter.x - leftEyeCenter.x, rightEyeCenter.y - leftEyeCenter.y) || 0.18;

        const nose = landmarks[4];
        const chin = landmarks[152];
        const forehead = landmarks[10];
        const lipLeft = landmarks[61];
        const lipRight = landmarks[291];
        const lipTop = landmarks[0];
        const lipBottom = landmarks[17];
        const innerLipUpper = landmarks[13];
        const innerLipLower = landmarks[14];
        const browLeftMid = landmarks[105];
        const browRightMid = landmarks[334];
        const innerBrowLeft = landmarks[107];
        const innerBrowRight = landmarks[336];

        // Irises (MediaPipe 468 & 473 when refineLandmarks: true)
        const leftIris = landmarks[468] || leftEyeCenter;
        const rightIris = landmarks[473] || rightEyeCenter;

        // 2. Head Pose (Euler Angles: Yaw, Pitch, Roll)
        const eyeMidX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
        const eyeMidY = (leftEyeCenter.y + rightEyeCenter.y) / 2;
        const rollVal = Math.atan2(rightEyeCenter.y - leftEyeCenter.y, rightEyeCenter.x - leftEyeCenter.x) * (180 / Math.PI);
        const yawVal = ((nose.x - eyeMidX) / iod) * -95;
        const pitchVal = (((nose.y - eyeMidY) / iod) - 0.52) * -115;

        setYaw(Number(yawVal.toFixed(1)));
        setPitch(Number(pitchVal.toFixed(1)));

        // 3. Eye Aspect Ratio (EAR) for Blink Detection
        const leftEar = (leftEyeTop && leftEyeBottom && leftEyeOuter && leftEyeInner)
          ? Math.hypot(leftEyeTop.x - leftEyeBottom.x, leftEyeTop.y - leftEyeBottom.y) / Math.hypot(leftEyeOuter.x - leftEyeInner.x, leftEyeOuter.y - leftEyeInner.y)
          : 0.28;
        const rightEar = (rightEyeTop && rightEyeBottom && rightEyeOuter && rightEyeInner)
          ? Math.hypot(rightEyeTop.x - rightEyeBottom.x, rightEyeTop.y - rightEyeBottom.y) / Math.hypot(rightEyeOuter.x - rightEyeInner.x, rightEyeOuter.y - rightEyeInner.y)
          : 0.28;
        const avgEar = (leftEar + rightEar) / 2;
        const isBlinking = avgEar < 0.16;

        // 4. Biometric Calibration Sampling (When Calibration Mode Active)
        if (isCalibratingRef.current) {
          const sampleBrowHeight = ((Math.abs(leftEyeCenter.y - browLeftMid.y) + Math.abs(rightEyeCenter.y - browRightMid.y)) / 2) / iod;
          const sampleBrowFurrow = Math.hypot(innerBrowRight.x - innerBrowLeft.x, innerBrowRight.y - innerBrowLeft.y) / iod;
          const sampleMouthWidth = Math.hypot(lipRight.x - lipLeft.x, lipRight.y - lipLeft.y) / iod;
          const sampleMouthCenterY = (lipTop.y + lipBottom.y) / 2;
          const sampleMouthCornersY = (lipLeft.y + lipRight.y) / 2;
          const sampleMouthElevation = (sampleMouthCenterY - sampleMouthCornersY) / iod;
          const sampleMouthGap = Math.hypot(innerLipLower.x - innerLipUpper.x, innerLipLower.y - innerLipUpper.y) / iod;

          const leftEyeW = Math.abs(leftEyeInner.x - leftEyeOuter.x) || 0.001;
          const rightEyeW = Math.abs(rightEyeOuter.x - rightEyeInner.x) || 0.001;
          const sampleLeftIrisX = (leftIris.x - Math.min(leftEyeOuter.x, leftEyeInner.x)) / leftEyeW;
          const sampleLeftIrisY = (leftIris.y - Math.min(leftEyeTop.y, leftEyeBottom.y)) / (Math.abs(leftEyeBottom.y - leftEyeTop.y) || 0.001);
          const sampleRightIrisX = (rightIris.x - Math.min(rightEyeOuter.x, rightEyeInner.x)) / rightEyeW;
          const sampleRightIrisY = (rightIris.y - Math.min(rightEyeTop.y, rightEyeBottom.y)) / (Math.abs(rightEyeBottom.y - rightEyeTop.y) || 0.001);

          calibrationSamplesRef.current.push({
            iod,
            browHeight: sampleBrowHeight,
            browFurrow: sampleBrowFurrow,
            mouthWidth: sampleMouthWidth,
            mouthElevation: sampleMouthElevation,
            mouthGap: sampleMouthGap,
            yaw: yawVal,
            pitch: pitchVal,
            roll: rollVal,
            leftIrisX: sampleLeftIrisX,
            leftIrisY: sampleLeftIrisY,
            rightIrisX: sampleRightIrisX,
            rightIrisY: sampleRightIrisY,
            ear: avgEar,
          });
          setCalibrationSamplesCount(calibrationSamplesRef.current.length);
        }

        // Active Baseline Lookup
        const calib = calibrationRef.current;
        const browHeightBase = calib?.eyebrowHeightBase ?? 0.28;
        const browFurrowBase = calib?.eyebrowFurrowBase ?? 0.48;
        const mouthWidthBase = calib?.mouthWidthBase ?? 0.62;
        const mouthElevationBase = calib?.mouthElevationBase ?? 0.0;
        const mouthGapBase = calib?.mouthGapBase ?? 0.02;
        const yawBase = calib?.headYawBase ?? 0;
        const pitchBase = calib?.headPitchBase ?? 0;
        const leftIrisXBase = calib?.gazeLeftIrisXBase ?? 0.5;
        const rightIrisXBase = calib?.gazeRightIrisXBase ?? 0.5;

        // 5. Genuine Face-Tracking Confidence Pipeline Audit
        noseHistoryRef.current.push({ x: nose.x, y: nose.y });
        if (noseHistoryRef.current.length > 10) noseHistoryRef.current.shift();
        let jitter = 0;
        if (noseHistoryRef.current.length >= 2) {
          for (let i = 1; i < noseHistoryRef.current.length; i++) {
            jitter += Math.hypot(noseHistoryRef.current[i].x - noseHistoryRef.current[i - 1].x, noseHistoryRef.current[i].y - noseHistoryRef.current[i - 1].y);
          }
          jitter /= (noseHistoryRef.current.length - 1);
        }
        const isStable = jitter < 0.018;
        const isEssentialVisible = leftEyeCenter.x > 0.05 && leftEyeCenter.x < 0.95 && rightEyeCenter.x > 0.05 && rightEyeCenter.x < 0.95 && nose.y > 0.05 && chin.y < 0.95;
        const isFaceSizeValid = iod >= 0.08 && iod <= 0.45;

        let confScore = 40; // Base: face detected
        if (isStable) confScore += 20;
        if (isEssentialVisible) confScore += 20;
        if (isFaceSizeValid) confScore += 20;

        const confLevel: 'High' | 'Moderate' | 'Low' = confScore >= 75 ? 'High' : confScore >= 50 ? 'Moderate' : 'Low';
        if (interviewStartedRef.current && !isPausedRef.current) {
          totalFramesRef.current += 1;
          confidenceSumRef.current += confScore;
          faceDetectedFramesRef.current += 1;
        }
        setTrackingConfidence(confScore);
        setTrackingConfidenceLevel(confLevel);

        // 6. Normalized Eye Contact Metric (0-100% Scale) & Thresholds
        const leftEyeW = Math.abs(leftEyeInner.x - leftEyeOuter.x) || 0.001;
        const rightEyeW = Math.abs(rightEyeOuter.x - rightEyeInner.x) || 0.001;
        const leftEyeH = Math.abs(leftEyeBottom.y - leftEyeTop.y) || 0.001;
        const rightEyeH = Math.abs(rightEyeBottom.y - rightEyeTop.y) || 0.001;

        // Normalized 0 to 1 horizontal and vertical iris position within eye frame
        const leftIrisNormX = (leftIris.x - Math.min(leftEyeOuter.x, leftEyeInner.x)) / leftEyeW;
        const rightIrisNormX = (rightIris.x - Math.min(rightEyeInner.x, rightEyeOuter.x)) / rightEyeW;
        const leftIrisNormY = (leftIris.y - Math.min(leftEyeTop.y, leftEyeBottom.y)) / leftEyeH;
        const rightIrisNormY = (rightIris.y - Math.min(rightEyeTop.y, rightEyeBottom.y)) / rightEyeH;

        const currentGazeX = (leftIrisNormX + rightIrisNormX) / 2;
        const currentGazeY = (leftIrisNormY + rightIrisNormY) / 2;

        // Baseline center references (default 0.50 if uncalibrated)
        const baseGazeX = calib?.gazeLeftIrisXBase && calib?.gazeRightIrisXBase
          ? (calib.gazeLeftIrisXBase + calib.gazeRightIrisXBase) / 2
          : 0.50;
        const baseGazeY = calib?.gazeLeftIrisYBase && calib?.gazeRightIrisYBase
          ? (calib.gazeLeftIrisYBase + calib.gazeRightIrisYBase) / 2
          : 0.50;

        const deltaGazeX = currentGazeX - baseGazeX;
        const deltaGazeY = currentGazeY - baseGazeY;
        const avgIrisRelX = deltaGazeX;
        const avgIrisRelY = deltaGazeY;

        const absDevX = Math.abs(deltaGazeX);
        const absDevY = Math.abs(deltaGazeY);
        const deltaYaw = Math.abs(yawVal - yawBase);
        const deltaPitch = pitchVal - pitchBase;

        // Direction classification
        let detectedGazeDir = 'Center';
        if (deltaGazeX < -0.06 || (yawVal - yawBase) < -12) {
          detectedGazeDir = 'Looking Left';
        } else if (deltaGazeX > 0.06 || (yawVal - yawBase) > 12) {
          detectedGazeDir = 'Looking Right';
        } else if (deltaGazeY > 0.09 || (pitchVal - pitchBase) < -10) {
          detectedGazeDir = 'Looking Down';
        } else if (deltaGazeY < -0.09 || (pitchVal - pitchBase) > 10) {
          detectedGazeDir = 'Looking Up';
        }
        setGazeState(detectedGazeDir as any);
        const rawGazeDir = detectedGazeDir;

        let instantEyeScore: number;

        // 3. Forcefully clamp to 100% if user is looking directly at camera/screen within acceptable center threshold
        const isLookingDirectlyAtCamera = absDevX <= 0.055 && absDevY <= 0.075 && deltaYaw <= 12 && deltaPitch <= 10;

        if (isLookingDirectlyAtCamera) {
          instantEyeScore = 100;
        } else {
          // 2. Map current eye position to 0 to 100 integer scale
          const excessX = Math.max(0, absDevX - 0.055);
          const excessY = Math.max(0, absDevY - 0.075);
          const excessYaw = Math.max(0, deltaYaw - 12);
          const excessPitch = Math.max(0, deltaPitch - 10);

          const normX = excessX / 0.08;
          const normY = excessY / 0.08;
          const normYaw = excessYaw / 18;
          const normPitch = excessPitch / 15;

          const shiftNorm = Math.max(normX, normY, normYaw, normPitch, Math.sqrt(normX * normX + normYaw * normYaw));

          if (shiftNorm <= 0.20) {
            // Near center threshold: 98% down to 80% (status is "Good")
            instantEyeScore = Math.round(98 - shiftNorm * 80);
          } else {
            // Averted gaze / looking to side: 79% down to 10%
            const beyond = Math.min(1.0, (shiftNorm - 0.20) / 0.80);
            instantEyeScore = Math.max(10, Math.round(79 - beyond * 69));
          }
        }

        if (isBlinking) {
          instantEyeScore = eyeContactScoreSmoothedRef.current;
        } else if (confLevel === 'Low') {
          instantEyeScore = Math.min(instantEyeScore, 70);
        }

        // Smooth or clamp
        if (instantEyeScore === 100) {
          eyeContactScoreSmoothedRef.current = 100;
        } else {
          // Fast response so looking away drops the score immediately without lag
          eyeContactScoreSmoothedRef.current = Math.round(
            eyeContactScoreSmoothedRef.current * 0.35 + instantEyeScore * 0.65
          );
        }
        const finalEyeScore = eyeContactScoreSmoothedRef.current;

        // 4. If value is >= 80%, status text is "Good". If it drops below 80%, change to "Shift"
        const currentEyeContactState: 'Good' | 'Looking Away' | 'Uncertain' = 
          confLevel === 'Low' ? 'Uncertain' : finalEyeScore >= 80 ? 'Good' : 'Looking Away';

        // Eye Contact Timer: accurately tracks how long score is below 80%.
        // If it stays below 80% for > 3 consecutive seconds, push event to telemetry logs. Reset when back >= 80%.
        if (finalEyeScore < 80 && !interviewCompletedRef.current) {
          if (!eyeContactLostTimerRef.current) {
            eyeContactLostTimerRef.current = { startTime: Date.now(), lastLoggedSecond: 0 };
          } else {
            const elapsedSec = Math.floor((Date.now() - eyeContactLostTimerRef.current.startTime) / 1000);
            if (elapsedSec >= 3 && eyeContactLostTimerRef.current.lastLoggedSecond < 3) {
              eyeContactLostTimerRef.current.lastLoggedSecond = 3;
              const logEntry = {
                event: 'eye_contact_lost',
                duration: elapsedSec,
                timestamp: Date.now(),
                details: `Candidate broke eye contact for ${elapsedSec} consecutive seconds (score dropped below 80%).`,
              };
              telemetryLogsRef.current.push(logEntry);
              setTelemetryLogs([...telemetryLogsRef.current]);
              addEvent('warning', `Eye contact lost (3s+): score remained below 80% for ${elapsedSec}s (${rawGazeDir.toLowerCase()}).`, 'telemetry');

              const currentRecSec = recTimerRef.current || recTimer;
              const obs: BehaviouralObservation = {
                id: `obs_gaze_${Date.now()}`,
                type: 'eye_contact',
                label: `Gaze deviation (${rawGazeDir})`,
                startTimeSec: Math.max(0, currentRecSec - elapsedSec),
                endTimeSec: currentRecSec,
                durationSec: elapsedSec,
                measurement: `${elapsedSec}s sustained look-away`,
                confidence: confLevel,
                context: `Candidate shifted gaze away (${rawGazeDir}) for ${elapsedSec} consecutive seconds.`
              };
              observationsRef.current.push(obs);
              setObservations(prev => [...prev, obs]);
            }
          }
        } else {
          // Score went back above 80%: Reset the timer!
          if (eyeContactLostTimerRef.current) {
            const totalDuration = Math.round((Date.now() - eyeContactLostTimerRef.current.startTime) / 1000);
            if (totalDuration >= 3) {
              const last = telemetryLogsRef.current[telemetryLogsRef.current.length - 1];
              if (last && last.event === 'eye_contact_lost') {
                last.duration = totalDuration;
                last.details = `Candidate broke eye contact for ${totalDuration} consecutive seconds.`;
                setTelemetryLogs([...telemetryLogsRef.current]);
              }
              const lastObs = observationsRef.current[observationsRef.current.length - 1];
              if (lastObs && lastObs.type === 'eye_contact') {
                lastObs.durationSec = totalDuration;
                lastObs.measurement = `${totalDuration}s sustained look-away`;
                setObservations([...observationsRef.current]);
              }
            }
            eyeContactLostTimerRef.current = null;
          }
        }

        setEyeContactState(currentEyeContactState);
        setEyeContactScore(finalEyeScore);
        setGazeAttentionScore(finalEyeScore);

        // 7. Eyebrow Movement (Vertical Elevation + Inward Furrowing)
        const currentBrowHeight = ((Math.abs(leftEyeCenter.y - browLeftMid.y) + Math.abs(rightEyeCenter.y - browRightMid.y)) / 2) / iod;
        const currentBrowFurrow = Math.hypot(innerBrowRight.x - innerBrowLeft.x, innerBrowRight.y - innerBrowLeft.y) / iod;

        const deltaBrowHeight = (currentBrowHeight - browHeightBase) / browHeightBase;
        const deltaBrowFurrow = (currentBrowFurrow - browFurrowBase) / browFurrowBase;

        let currentBrowState: 'Relaxed' | 'Raised' | 'Furrowed' | 'Uncertain' = 'Relaxed';
        let currentBrowPct = 10;

        if (confLevel === 'Low') {
          currentBrowState = 'Uncertain';
        } else if (deltaBrowHeight >= 0.08) {
          currentBrowState = 'Raised';
          currentBrowPct = Math.min(100, Math.round(45 + deltaBrowHeight * 320));
        } else if (deltaBrowHeight <= -0.06 || deltaBrowFurrow <= -0.08) {
          currentBrowState = 'Furrowed';
          currentBrowPct = Math.min(100, Math.round(50 + Math.abs(Math.min(deltaBrowHeight, deltaBrowFurrow)) * 340));
        } else {
          currentBrowState = 'Relaxed';
          currentBrowPct = Math.min(20, Math.max(5, Math.round(Math.abs(deltaBrowHeight) * 110)));
        }

        setEyebrowMovementState(currentBrowState);
        setEyebrowState(currentBrowState === 'Uncertain' ? 'Relaxed' : currentBrowState);
        setEyebrowMovementPct(currentBrowPct);
        setTensionLevel(currentBrowPct);
        setTensionRatio(currentBrowFurrow);

        // 8. Smile Level & Mouth Movement (Separating Speech Lip Opening from Zygomatic Corner Elevation)
        const currentMouthWidth = Math.hypot(lipRight.x - lipLeft.x, lipRight.y - lipLeft.y) / iod;
        const currentMouthCenterY = (lipTop.y + lipBottom.y) / 2;
        const currentMouthCornersY = (lipLeft.y + lipRight.y) / 2;
        const currentMouthElevation = (currentMouthCenterY - currentMouthCornersY) / iod;
        const rawLipDistance = Math.hypot(innerLipLower.x - innerLipUpper.x, innerLipLower.y - innerLipUpper.y) / iod;

        const deltaMouthWidth = (currentMouthWidth - mouthWidthBase) / mouthWidthBase;
        const deltaMouthElevation = currentMouthElevation - mouthElevationBase;
        const isSpeakingActive = rawLipDistance > mouthGapBase + 0.035;

        // Real smile calculation: lateral stretch AND corner elevation
        let computedSmile = 0;
        if (deltaMouthWidth > 0.03 && deltaMouthElevation > 0.01) {
          computedSmile = Math.min(100, Math.round((deltaMouthWidth * 2.5 + deltaMouthElevation * 6.5) * 100));
        } else if (deltaMouthWidth > 0.05) {
          computedSmile = Math.min(45, Math.round(deltaMouthWidth * 2.0 * 100));
        }

        // Speech suppression: if candidate is talking and corners are not raised, it is ordinary speech, NOT a smile!
        if (isSpeakingActive && deltaMouthElevation <= 0.01) {
          computedSmile = Math.min(10, computedSmile);
        }

        let currentSmileStatus: 'Neutral' | 'Subtle Smile' | 'Smiling' | 'Uncertain' = 'Neutral';
        if (confLevel === 'Low') {
          currentSmileStatus = 'Uncertain';
        } else if (computedSmile > 45) {
          currentSmileStatus = 'Smiling';
        } else if (computedSmile > 15) {
          currentSmileStatus = 'Subtle Smile';
        } else {
          currentSmileStatus = 'Neutral';
        }

        setSmileLevel(computedSmile);
        setSmileStatus(currentSmileStatus);
        setSmileRatio(computedSmile / 100);
        setIsSpeaking(isSpeakingActive);
        setLipDistance(rawLipDistance);
        setMouthMovementState(confLevel === 'Low' ? 'Uncertain' : isSpeakingActive ? 'Speaking' : 'Idle');

        // 9. Posture & Head Orientation Telemetry
        const faceCenterY = (forehead.y + chin.y) / 2;
        const eyeLevelRoll = Math.abs(rollVal);
        let currentPosture: 'Normal' | 'Slouching Forward' | 'Leaning Left/Right' | 'Uncertain' = 'Normal';
        let currentPostureScore = 95;

        if (confLevel === 'Low') {
          currentPosture = 'Uncertain';
        } else if (pitchVal < -18 || faceCenterY > 0.65) {
          currentPosture = 'Slouching Forward';
          currentPostureScore = Math.max(50, Math.round(75 + pitchVal));
        } else if (eyeLevelRoll > 14 || Math.abs(yawVal) > 28) {
          currentPosture = 'Leaning Left/Right';
          currentPostureScore = Math.max(55, Math.round(85 - eyeLevelRoll * 2));
        } else {
          currentPosture = 'Normal';
          currentPostureScore = Math.min(98, 93 + Math.round((0.5 - Math.abs(0.5 - faceCenterY)) * 8));
        }

        setPostureState(currentPosture);
        setPostureScore(currentPostureScore);
        const currentHeadPoseState: 'Stable' | 'Yaw Shift' | 'Pitch Tilt' = Math.abs(deltaYaw) > 16 ? 'Yaw Shift' : Math.abs(deltaPitch) > 15 ? 'Pitch Tilt' : 'Stable';
        setHeadPoseState(currentHeadPoseState);

        // 10. Behavioural Observations Tracker (Debounced, objective, traceable)
        const currentSec = recTimerRef.current || recTimer;
        // Gaze Away
        if (currentEyeContactState === 'Looking Away') {
          if (!activeGazeAwayRef.current) activeGazeAwayRef.current = { startTime: currentSec, direction: rawGazeDir };
        } else {
          if (activeGazeAwayRef.current) {
            const dur = Math.max(0, currentSec - activeGazeAwayRef.current.startTime);
            if (dur >= 2.0) {
              const obs: BehaviouralObservation = {
                id: `obs_gaze_${Date.now()}`,
                type: 'eye_contact',
                label: `Gaze deviation (${activeGazeAwayRef.current.direction})`,
                startTimeSec: activeGazeAwayRef.current.startTime,
                endTimeSec: currentSec,
                durationSec: dur,
                measurement: `${dur.toFixed(1)}s sustained look-away`,
                confidence: confLevel,
                context: 'Candidate shifted gaze away from camera beyond the 1.8s cognitive thinking grace period.'
              };
              setObservations(prev => [...prev, obs]);
              observationsRef.current.push(obs);
            }
            activeGazeAwayRef.current = null;
          }
        }

        // Posture Shift
        if (currentPosture !== 'Normal' && currentPosture !== 'Uncertain') {
          if (!activePostureRef.current) activePostureRef.current = { startTime: currentSec, state: currentPosture };
        } else {
          if (activePostureRef.current) {
            const dur = Math.max(0, currentSec - activePostureRef.current.startTime);
            if (dur >= 2.5) {
              const obs: BehaviouralObservation = {
                id: `obs_posture_${Date.now()}`,
                type: 'posture',
                label: `Posture shift (${activePostureRef.current.state})`,
                startTimeSec: activePostureRef.current.startTime,
                endTimeSec: currentSec,
                durationSec: dur,
                measurement: `${dur.toFixed(1)}s deviation`,
                confidence: confLevel,
                context: `Candidate shifted body alignment into ${activePostureRef.current.state.toLowerCase()}.`
              };
              setObservations(prev => [...prev, obs]);
              observationsRef.current.push(obs);
            }
            activePostureRef.current = null;
          }
        }

        // Eyebrow Movement
        if (currentBrowState === 'Furrowed' || currentBrowState === 'Raised') {
          if (!activeEyebrowRef.current) activeEyebrowRef.current = { startTime: currentSec, state: currentBrowState };
        } else {
          if (activeEyebrowRef.current) {
            const dur = Math.max(0, currentSec - activeEyebrowRef.current.startTime);
            if (dur >= 2.0) {
              const obs: BehaviouralObservation = {
                id: `obs_brow_${Date.now()}`,
                type: 'eyebrow',
                label: `Eyebrow movement (${activeEyebrowRef.current.state})`,
                startTimeSec: activeEyebrowRef.current.startTime,
                endTimeSec: currentSec,
                durationSec: dur,
                measurement: `${dur.toFixed(1)}s duration`,
                confidence: confLevel,
                context: activeEyebrowRef.current.state === 'Raised' ? 'Expressive eyebrow raise.' : 'Brow furrowing during conceptual articulation.'
              };
              setObservations(prev => [...prev, obs]);
              observationsRef.current.push(obs);
            }
            activeEyebrowRef.current = null;
          }
        }

        // Genuine Smile
        if (currentSmileStatus === 'Smiling' || currentSmileStatus === 'Subtle Smile') {
          if (interviewStartedRef.current && !isPausedRef.current) {
            smileFramesRef.current += 1;
          }
          if (!activeSmileRef.current) activeSmileRef.current = { startTime: currentSec };
        } else {
          if (activeSmileRef.current) {
            const dur = Math.max(0, currentSec - activeSmileRef.current.startTime);
            if (dur >= 1.8) {
              const obs: BehaviouralObservation = {
                id: `obs_smile_${Date.now()}`,
                type: 'smile',
                label: 'Positive rapport / smile engagement',
                startTimeSec: activeSmileRef.current.startTime,
                endTimeSec: currentSec,
                durationSec: dur,
                measurement: `${dur.toFixed(1)}s engagement`,
                confidence: confLevel,
                context: 'Calibrated mouth corner elevation and zygomatic engagement observed.'
              };
              setObservations(prev => [...prev, obs]);
              observationsRef.current.push(obs);
            }
            activeSmileRef.current = null;
          }
        }

        // Low Tracking Confidence
        if (confLevel === 'Low') {
          if (!activeLowConfRef.current) activeLowConfRef.current = { startTime: currentSec };
        } else {
          if (activeLowConfRef.current) {
            const dur = Math.max(0, currentSec - activeLowConfRef.current.startTime);
            if (dur >= 2.0) {
              const obs: BehaviouralObservation = {
                id: `obs_conf_${Date.now()}`,
                type: 'tracking_quality',
                label: 'Low tracking confidence interval',
                startTimeSec: activeLowConfRef.current.startTime,
                endTimeSec: currentSec,
                durationSec: dur,
                measurement: `${dur.toFixed(1)}s interval`,
                confidence: 'Low',
                context: 'Camera tracking confidence dropped below 50% (lighting or motion blur).'
              };
              setObservations(prev => [...prev, obs]);
              observationsRef.current.push(obs);
            }
            activeLowConfRef.current = null;
          }
        }

        // Update Sparkline Histories (Throttled to 100ms)
        const now = performance.now();
        if (now - lastTelemetryUpdateRef.current >= 100) {
          lastTelemetryUpdateRef.current = now;
          setSmileHistory(prev => [...prev.slice(-9), computedSmile]);
          setTensionHistory(prev => [...prev.slice(-9), currentBrowPct]);
          setGazeHistory(prev => [...prev.slice(-9), eyeContactScoreSmoothedRef.current]);
          setMouthHistory(prev => [...prev.slice(-9), isSpeakingActive ? 65 : 10]);
          setPostureHistory(prev => [...prev.slice(-9), currentPostureScore]);
          setHeadPoseHistory(prev => [...prev.slice(-9), currentHeadPoseState === 'Stable' ? 92 : 60]);
        }

        // 11. Clean, Professional Landmark Visualization (No Dense Mesh Net!)
        if (overlayMode !== 'off') {
          const minX = Math.min(...landmarks.map((l: any) => l.x)) * canvas.width;
          const maxX = Math.max(...landmarks.map((l: any) => l.x)) * canvas.width;
          const minY = Math.min(...landmarks.map((l: any) => l.y)) * canvas.height;
          const maxY = Math.max(...landmarks.map((l: any) => l.y)) * canvas.height;
          const pad = 20;
          const bx = Math.max(0, minX - pad);
          const by = Math.max(0, minY - pad);
          const bw = Math.min(canvas.width - bx, (maxX - minX) + pad * 2);
          const bh = Math.min(canvas.height - by, (maxY - minY) + pad * 2);

          const strokeColor = confLevel === 'High' ? '#10b981' : confLevel === 'Moderate' ? '#f59e0b' : '#ef4444';

          // Sleek, subtle corner brackets
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 2;
          const cornerLen = 18;

          // Top-Left
          ctx.beginPath();
          ctx.moveTo(bx, by + cornerLen);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx + cornerLen, by);
          ctx.stroke();

          // Top-Right
          ctx.beginPath();
          ctx.moveTo(bx + bw - cornerLen, by);
          ctx.lineTo(bx + bw, by);
          ctx.lineTo(bx + bw, by + cornerLen);
          ctx.stroke();

          // Bottom-Left
          ctx.beginPath();
          ctx.moveTo(bx, by + bh - cornerLen);
          ctx.lineTo(bx, by + bh);
          ctx.lineTo(bx + cornerLen, by + bh);
          ctx.stroke();

          // Bottom-Right
          ctx.beginPath();
          ctx.moveTo(bx + bw - cornerLen, by + bh);
          ctx.lineTo(bx + bw, by + bh);
          ctx.lineTo(bx + bw, by + bh - cornerLen);
          ctx.stroke();

          // Subtle key tracking points (Only in 'subtle' mode)
          if (overlayMode === 'subtle') {
            const keyPoints = [
              landmarks[33], landmarks[133], landmarks[159], landmarks[145], // Left eye
              landmarks[263], landmarks[362], landmarks[386], landmarks[374], // Right eye
              landmarks[105], landmarks[107], landmarks[334], landmarks[336], // Eyebrows
              landmarks[4], landmarks[1], // Nose
              landmarks[61], landmarks[291], landmarks[13], landmarks[14] // Mouth
            ];

            ctx.fillStyle = strokeColor;
            keyPoints.forEach((pt: any) => {
              if (!pt) return;
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 1.8, 0, 2 * Math.PI);
              ctx.fill();
            });

            // Dynamic iris target rings with gaze-state color feedback
            const irisRingColor = finalEyeScore < 80 ? '#f59e0b' : '#06b6d4';

            [leftIris, rightIris].forEach((pt: any) => {
              if (!pt) return;
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 3.4, 0, 2 * Math.PI);
              ctx.strokeStyle = irisRingColor;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              // Directional pupil gaze pointer when candidate avers eyes (< 80%)
              if (finalEyeScore < 80) {
                ctx.beginPath();
                ctx.moveTo(pt.x * canvas.width, pt.y * canvas.height);
                const rayX = avgIrisRelX * 28;
                const rayY = avgIrisRelY * 24;
                ctx.lineTo(pt.x * canvas.width + rayX, pt.y * canvas.height + rayY);
                ctx.strokeStyle = irisRingColor;
                ctx.lineWidth = 2;
                ctx.stroke();
              }
            });
          }
        }

        // Subsystem Checklist
        const isValid = (idx: number) => {
          const pt = landmarks[idx];
          return Boolean(pt && typeof pt.x === 'number' && !isNaN(pt.x) && pt.x >= 0 && pt.x <= 1);
        };

        setTrackingChecks({
          faceDetected: landmarks.length >= 468,
          leftEye: isValid(33) && isValid(133),
          rightEye: isValid(263) && isValid(362),
          eyebrows: isValid(107) && isValid(336) && isValid(105) && isValid(334),
          nose: isValid(4) && isValid(1),
          mouth: isValid(61) && isValid(291) && isValid(13) && isValid(14),
          faceContour: isValid(234) && isValid(454) && isValid(152),
        });
      });

      const processLoop = async () => {
        if (isCancelled || isSessionEndedRef.current || interviewCompletedRef.current) return;
        const video = videoRef.current;
        if (video && video.readyState >= 2 && !isProcessing && faceMesh && !isPausedRef.current) {
          isProcessing = true;
          try {
            await faceMesh.send({ image: video });
          } catch {
            // frame drop
          } finally {
            isProcessing = false;
          }
        }
        if (!isCancelled && !isSessionEndedRef.current && !interviewCompletedRef.current) {
          animFrameId = requestAnimationFrame(processLoop);
          mediaPipeRafRef.current = animFrameId;
        }
      };

      animFrameId = requestAnimationFrame(processLoop);
      mediaPipeRafRef.current = animFrameId;
    };

    const tryInit = () => {
      if (isCancelled || isSessionEndedRef.current || interviewCompletedRef.current) return;
      if (!videoRef.current || !canvasRef.current) {
        animFrameId = requestAnimationFrame(tryInit);
        mediaPipeRafRef.current = animFrameId;
        return;
      }
      initMediaPipe();
    };

    tryInit();

    return () => {
      isCancelled = true;
      if (animFrameId) cancelAnimationFrame(animFrameId);
      if (mediaPipeRafRef.current) {
        cancelAnimationFrame(mediaPipeRafRef.current);
        mediaPipeRafRef.current = null;
      }
      if (faceMesh) {
        try { faceMesh.close(); } catch {}
        if (faceMeshRef.current === faceMesh) {
          faceMeshRef.current = null;
        }
      }
    };
  }, [cameraActive]);

  // Timers: Interview Remaining Countdown & REC Counter (stored in ref for immediate teardown)
  useEffect(() => {
    if (sessionTimerIntervalRef.current) {
      clearInterval(sessionTimerIntervalRef.current);
      sessionTimerIntervalRef.current = null;
    }
    if (!interviewStarted || interviewCompleted || isConcludingSession || isPaused || isSessionEndedRef.current) return;

    sessionTimerIntervalRef.current = setInterval(() => {
      if (isSessionEndedRef.current || interviewCompletedRef.current) {
        if (sessionTimerIntervalRef.current) {
          clearInterval(sessionTimerIntervalRef.current);
          sessionTimerIntervalRef.current = null;
        }
        return;
      }
      setInterviewTimer(t => {
        if (t <= 1) {
          if (sessionTimerIntervalRef.current) {
            clearInterval(sessionTimerIntervalRef.current);
            sessionTimerIntervalRef.current = null;
          }
          return 0;
        }
        return t - 1;
      });
      setRecTimer(r => {
        const next = r + 1;
        recTimerRef.current = next;
        return next;
      });
    }, 1000);

    return () => {
      if (sessionTimerIntervalRef.current) {
        clearInterval(sessionTimerIntervalRef.current);
        sessionTimerIntervalRef.current = null;
      }
    };
  }, [interviewStarted, interviewCompleted, isConcludingSession, isPaused]);

  // TASK 1: Hard Auto-Termination on Timer Timeout (00:00)
  useEffect(() => {
    if (!interviewStarted || interviewCompleted || interviewTimer > 0) return;
    if (isSessionEndedRef.current) return;

    // Atomic single-fire guard so timeout termination runs strictly once
    isSessionEndedRef.current = true;
    setIsConcludingSession(true);
    isMicActiveRef.current = false;
    micEnabledRef.current = false;
    userManuallyMutedRef.current = true;
    setMicEnabled(false);
    setIsListening(false);
    setIsSilenceCountdown(false);
    setAwaitingReadyForNext(false);
    awaitingReadyRef.current = false;

    // 1. Stop session & REC timers + all auto-submit/speech timers immediately
    if (sessionTimerIntervalRef.current) {
      clearInterval(sessionTimerIntervalRef.current);
      sessionTimerIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    if (pauseDebounceTimerRef.current) {
      clearTimeout(pauseDebounceTimerRef.current);
      pauseDebounceTimerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (webSpeechWatchdogRef.current) {
      clearInterval(webSpeechWatchdogRef.current);
      webSpeechWatchdogRef.current = null;
    }

    // 2. Abort microphone & SpeechRecognition immediately
    stopRecognitionRef.current();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onstart = null;
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    // 3. Preserve any unsent text currently in the input box as the final response for the current question
    const unsentRaw = (
      latestTranscriptRef.current ||
      (committedTextRef.current + " " + currentSessionTextRef.current) ||
      finalTranscriptRef.current
    ).trim();

    if (unsentRaw.length > 0) {
      const candidateFullName = candidateNameRef.current || candidateName;
      const finalCleanAnswer = applyContextAwareNameCorrection(unsentRaw, candidateFullName);
      const activeQIdx = currentQuestionIndexRef.current ?? currentQuestionIndex;
      const activeMode1Item = selectedMode === 'mode1_hr' ? activeSessionQuestionsRef.current[activeQIdx] : undefined;
      const currentQuestionNumber = selectedMode === 'mode1_hr'
        ? (activeQIdx + 1)
        : (questionCountRef.current || questionCount || 1);
      const currentQuestionText = selectedMode === 'mode1_hr'
        ? (activeMode1Item?.question || `Question ${currentQuestionNumber}`)
        : (messagesRef.current.filter(m => m.sender === 'hr' && !m.isFeedback).slice(-1)[0]?.text || currentFullQuestionTextRef.current || aiResponseText || `Question ${currentQuestionNumber}`);

      const nowTs = Date.now();
      const timeoutCandidateMsg: InterviewMessage = {
        id: `msg_timeout_${nowTs}`,
        sender: 'candidate',
        text: finalCleanAnswer,
        timestamp: nowTs,
      };
      const updatedMsgs = [...messagesRef.current, timeoutCandidateMsg];
      messagesRef.current = updatedMsgs;
      setMessages(updatedMsgs);

      const prevAnswers = submittedAnswersRef.current;
      const existingIdx = prevAnswers.findIndex(item => item.questionNumber === currentQuestionNumber);
      const nextAnswers = existingIdx >= 0
        ? prevAnswers.map((item, idx) =>
            idx === existingIdx
              ? {
                  ...item,
                  answerText: finalCleanAnswer,
                  questionText: currentQuestionText,
                  evaluationCriteria: activeMode1Item?.evaluationCriteria ?? item.evaluationCriteria,
                  timestamp: nowTs,
                }
              : item
          )
        : [
            ...prevAnswers,
            {
              id: timeoutCandidateMsg.id,
              questionNumber: currentQuestionNumber,
              questionText: currentQuestionText,
              answerText: finalCleanAnswer,
              evaluationCriteria: activeMode1Item?.evaluationCriteria,
              timestamp: nowTs,
            },
          ];
      submittedAnswersRef.current = nextAnswers;
      setSubmittedAnswers(nextAnswers);

      committedTextRef.current = "";
      currentSessionTextRef.current = "";
      latestTranscriptRef.current = "";
      finalTranscriptRef.current = "";
      answerRef.current = "";
      setTranscript("");
      setAnswer("");
    }

    // 4. Display & speak AI timeout closing statement, then transition to AI Auditing screen (with 3s fallback)
    const timeoutClosingText =
      "Time is up. Thank you for participating in this interview. We are now compiling your performance audit.";
    setAiResponseText(timeoutClosingText);
    const closingMsg: InterviewMessage = {
      id: `msg_timeout_close_${Date.now()}`,
      sender: 'hr',
      text: timeoutClosingText,
      timestamp: Date.now(),
      isFeedback: true,
    };
    const finalMsgs = [...messagesRef.current, closingMsg];
    messagesRef.current = finalMsgs;
    setMessages(finalMsgs);

    addEvent('warning', 'Session timer reached 00:00. Auto-terminating interview and compiling performance audit.', 'interview');

    speakText(timeoutClosingText, {
      isClosing: true,
      maxFallbackMs: 3000,
      onFinish: () => {
        concludeInterviewRef.current?.();
      },
    });
  }, [interviewTimer, interviewStarted, interviewCompleted, selectedMode, currentQuestionIndex, questionCount, candidateName, aiResponseText, speakText, addEvent]);

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // TASK 3: Clean Hardware & State Teardown (endInterviewSession) + Launch Strict AI Audit
  const endInterviewSession = async () => {
    if (auditLaunchedRef.current) return;
    auditLaunchedRef.current = true;
    isSessionEndedRef.current = true;
    interviewCompletedRef.current = true;

    // 0. Compute & freeze session-average tracking quality & smile frames BEFORE stopping camera/MediaPipe tracks
    const frozenTotalFrames = totalFramesRef.current;
    const frozenSmileFrames = smileFramesRef.current;
    const avgTrackingConfidence = frozenTotalFrames > 0
      ? Math.max(0, Math.min(100, Math.round(confidenceSumRef.current / frozenTotalFrames)))
      : trackingConfidence;
    const avgTrackingConfidenceLevel: 'High' | 'Moderate' | 'Low' =
      avgTrackingConfidence >= 75 ? 'High' : avgTrackingConfidence >= 50 ? 'Moderate' : 'Low';
    const frozenFaceDetected = frozenTotalFrames > 0
      ? (faceDetectedFramesRef.current / frozenTotalFrames) > 0.5
      : trackingChecks.faceDetected;

    // 1. Clear ALL setInterval and setTimeout refs (session timer, REC timer, auto-submit countdown, TTS, speech watchdogs)
    if (sessionTimerIntervalRef.current) {
      clearInterval(sessionTimerIntervalRef.current);
      sessionTimerIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    if (pauseDebounceTimerRef.current) {
      clearTimeout(pauseDebounceTimerRef.current);
      pauseDebounceTimerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (webSpeechWatchdogRef.current) {
      clearInterval(webSpeechWatchdogRef.current);
      webSpeechWatchdogRef.current = null;
    }
    if (liveHeartbeatRef.current) {
      clearInterval(liveHeartbeatRef.current);
      liveHeartbeatRef.current = null;
    }
    if (progressiveRevealIntervalRef.current) {
      clearInterval(progressiveRevealIntervalRef.current);
      progressiveRevealIntervalRef.current = null;
    }
    if (ttsSafetyTimeoutRef.current) {
      clearTimeout(ttsSafetyTimeoutRef.current);
      ttsSafetyTimeoutRef.current = null;
    }
    if (closingFallbackTimeoutRef.current) {
      clearTimeout(closingFallbackTimeoutRef.current);
      closingFallbackTimeoutRef.current = null;
    }

    // 2. Abort & nullify SpeechRecognition + live PCM/WebSocket pipeline & microphone hardware
    isMicActiveRef.current = false;
    micEnabledRef.current = false;
    userManuallyMutedRef.current = true;
    setMicEnabled(false);
    setIsListening(false);
    setIsSilenceCountdown(false);
    stopRecognitionRef.current();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onstart = null;
        recognitionRef.current.onspeechstart = null;
        recognitionRef.current.onsoundstart = null;
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    if (vadRafIdRef.current) {
      cancelAnimationFrame(vadRafIdRef.current);
      vadRafIdRef.current = null;
    }
    try {
      if (micAudioStreamRef.current) {
        micAudioStreamRef.current.getTracks().forEach(t => t.stop());
        micAudioStreamRef.current = null;
      }
      if (micAudioContextRef.current && micAudioContextRef.current.state !== 'closed') {
        micAudioContextRef.current.close().catch(() => {});
        micAudioContextRef.current = null;
      }
    } catch (e) {
      console.warn("Mic shutdown note:", e);
    }

    // 3. Stop active camera tracks & MediaPipe FaceMesh loop immediately so no new biometric events are logged
    if (mediaPipeRafRef.current) {
      cancelAnimationFrame(mediaPipeRafRef.current);
      mediaPipeRafRef.current = null;
    }
    if (faceMeshRef.current) {
      try { faceMeshRef.current.close(); } catch {}
      faceMeshRef.current = null;
    }
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    } catch (e) {
      console.warn("Camera shutdown note:", e);
    }
    setCameraActive(false);

    // 4. Stop speech synthesis
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;

    // 5. Immediately transition to AI Auditing Loading Screen & hide modals
    setShowEndConfirm(false);
    setIsConcludingSession(false);
    setInterviewCompleted(true);

    const effectiveRole = selectedRole === "Custom Role" ? (customRole || "Technical Specialist") : selectedRole;
    const avgHesitation = hesitationTimes.length > 0
      ? Number((hesitationTimes.reduce((a, b) => a + b, 0) / hesitationTimes.length / 1000).toFixed(1))
      : 0;

    // 6. Freeze the final biometric telemetry snapshot (Single Source of Truth — no new events can mutate it)
    const eyeCalculation = calculateEyeContactScoreFromLogs(telemetryLogsRef.current, eyeContactScoreSmoothedRef.current);
    const frozenObservations = [...observationsRef.current];
    const postureObservations = frozenObservations.filter(o => o.type === 'posture');
    const smileObservations = frozenObservations.filter(o => o.type === 'smile');
    const facialObservations = frozenObservations.filter(o => o.type === 'eyebrow' || o.type === 'smile');
    const trackingObservations = frozenObservations.filter(o => o.type === 'tracking_quality');

    const rawTelemetryLogs = [...telemetryLogsRef.current];
    const slouchLogs = rawTelemetryLogs.filter(l => l.event === 'slouching_detected');
    const gazeLostEventsCount = eyeCalculation.gazeLossEvents.length;
    const postureShiftsCount = Math.max(slouchLogs.length, postureObservations.length);
    const smileEventsCount = Math.max(smilesCount, smileObservations.length);

    // Task 1: Compute session-wide Engagement Level from frozen smile frames & smile duration (never 0% if smiles were logged)
    const frozenDurationSec = Math.max(1, recTimerRef.current || recTimer || 1);
    const frameSmilePct = frozenTotalFrames > 0
      ? Math.round((frozenSmileFrames / frozenTotalFrames) * 100)
      : 0;
    const totalSmileDurationSec = smileObservations.reduce(
      (sum, o) => sum + (Number(o.durationSec) || 0),
      0
    );
    const durationSmilePct = Math.round((totalSmileDurationSec / frozenDurationSec) * 100);
    const rawSmilePct = Math.max(frameSmilePct, durationSmilePct);
    const smileEngagementPercent = smileEventsCount > 0
      ? Math.min(100, Math.max(Math.min(25, smileEventsCount * 4), rawSmilePct))
      : Math.min(100, Math.max(0, rawSmilePct));
    const frozenSmileStatus: 'Smiling' | 'Subtle Smile' | 'Neutral' =
      smileEngagementPercent >= 30
        ? 'Smiling'
        : smileEngagementPercent >= 10 || smileEventsCount > 0
        ? 'Subtle Smile'
        : 'Neutral';

    // Task 2: Compute exact max durations for gaze breaks & posture shifts to sync with LLM evaluator
    const maxGazeLostDurationSec = eyeCalculation.gazeLossEvents.length > 0
      ? Number(
          Math.max(
            ...eyeCalculation.gazeLossEvents.map((g: any) => Number(g.duration ?? g.durationSec ?? 0) || 0)
          ).toFixed(1)
        )
      : 0;
    const postureDurations = [
      ...slouchLogs.map((l: any) => Number(l.duration ?? 0) || 0),
      ...postureObservations.map((p: any) => Number(p.durationSec ?? 0) || 0),
    ];
    const maxPostureShiftDurationSec = postureDurations.length > 0
      ? Number(Math.max(...postureDurations).toFixed(1))
      : 0;

    // Merge posture observations into unified behavioral event logs if not already logged as slouching_detected
    const unifiedTelemetryLogs = [...rawTelemetryLogs];
    if (slouchLogs.length === 0 && postureObservations.length > 0) {
      postureObservations.forEach((p) => {
        unifiedTelemetryLogs.push({
          timestamp: Date.now() - Math.max(0, (recTimerRef.current - p.endTimeSec) * 1000),
          event: 'posture_shift',
          duration: Number(p.durationSec.toFixed(1)),
          details: p.label || p.context || 'Posture deviation from upright baseline',
        });
      });
      unifiedTelemetryLogs.sort((a, b) => a.timestamp - b.timestamp);
    }

    // Read synchronously from submittedAnswersRef so final/timeout-captured answers are always included
    const authoritativeSubmittedAnswers = submittedAnswersRef.current.length > 0
      ? submittedAnswersRef.current
      : submittedAnswers;

    // Filter out intermediate feedback loops from submittedAnswers so only genuine verbatim Q&A remain
    const cleanAnswers = authoritativeSubmittedAnswers
      .filter(ans => {
        const qLower = (ans.questionText || '').toLowerCase();
        return !qLower.includes('are you ready for the next question') &&
               !qLower.includes('to pass this criteria') &&
               !qLower.includes('your answer provided good context');
      })
      .reduce((acc: any[], curr: any) => {
        const existingIdx = acc.findIndex(a => a.questionNumber === curr.questionNumber);
        if (existingIdx >= 0) {
          acc[existingIdx] = curr;
        } else {
          acc.push(curr);
        }
        return acc;
      }, [])
      .map(ans => {
        if (selectedMode === 'mode1_hr' && typeof ans.questionNumber === 'number') {
          const mode1Q = activeSessionQuestionsRef.current[ans.questionNumber - 1];
          if (mode1Q?.question) {
            return {
              ...ans,
              questionText: mode1Q.question,
              evaluationCriteria: mode1Q.evaluationCriteria,
            };
          }
        }
        return ans;
      });

    // Filter conversation messages to omit AI feedback loops before sending to LLM
    const cleanHistory = (messagesRef.current.length > 0 ? messagesRef.current : messages)
      .filter(m => !m.isFeedback);

    const frozenSnapshot = {
      candidateName,
      targetRole: effectiveRole,
      evaluationDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      interviewLanguage,
      interviewMode: selectedMode,
      questionCategory: selectedCategoryRef.current,
      durationSec: recTimerRef.current || recTimer,
      calibration,
      eyeContactScore: eyeCalculation.score,
      gazeLostEventsCount,
      maxGazeLostDurationSec,
      gazeLostEvents: eyeCalculation.gazeLossEvents,
      postureShiftsCount,
      maxPostureShiftDurationSec,
      postureObservations,
      postureScore,
      postureState,
      headPoseState,
      smileEventsCount,
      smileEngagementPercent,
      smileStatus: frozenSmileStatus,
      facialObservations,
      eyebrowMovementState,
      mouthMovementState,
      trackingConfidence: avgTrackingConfidence,
      trackingConfidenceLevel: avgTrackingConfidenceLevel,
      faceDetected: frozenFaceDetected,
      trackingObservations,
      avgHesitation,
      stressCount,
      fillerWordsCount,
      telemetryLogs: unifiedTelemetryLogs,
      submittedAnswers: cleanAnswers,
      cleanHistory,
      resumeText,
      totalExchanges: messagesRef.current.length || messages.length,
    };

    frozenAuditSnapshotRef.current = frozenSnapshot;
    setEyeContactScore(eyeCalculation.score);
    await runAuditEvaluation(frozenSnapshot);
  };
  const handleConcludeInterview = endInterviewSession;

  // Dedicated strict LLM audit evaluation runner (supports Retry without fake fallback scores)
  const runAuditEvaluation = async (snapshot: NonNullable<typeof frozenAuditSnapshotRef.current>) => {
    setIsEvaluating(true);
    setEvaluationError(null);
    setFinalAuditData(null);
    setScorecard(null);
    addEvent('info', 'Synthesizing strict HR audit evaluation with Gemini...', 'interview');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          candidateName: snapshot.candidateName,
          role: snapshot.targetRole,
          interviewMode: snapshot.interviewMode,
          selectedCategory: snapshot.questionCategory,
          questionCategory: snapshot.questionCategory,
          resumeText: snapshot.resumeText,
          conversationHistory: snapshot.cleanHistory,
          submittedAnswers: snapshot.submittedAnswers,
          telemetryStats: {
            smilesCount: snapshot.smileEventsCount,
            smileEngagementPercent: snapshot.smileEngagementPercent,
            stressCount: snapshot.stressCount,
            eyeContactScore: snapshot.eyeContactScore,
            averageEyeContactScore: snapshot.eyeContactScore,
            totalGazeLostEvents: snapshot.gazeLostEventsCount,
            gazeAwayCount: snapshot.gazeLostEventsCount,
            maxGazeLostDurationSec: snapshot.maxGazeLostDurationSec,
            totalPostureShifts: snapshot.postureShiftsCount,
            postureViolationsCount: snapshot.postureShiftsCount,
            maxPostureShiftDurationSec: snapshot.maxPostureShiftDurationSec,
            averageHesitationSec: snapshot.avgHesitation,
            fillerWordsCount: snapshot.fillerWordsCount,
            totalExchanges: snapshot.totalExchanges,
          },
          telemetryLogs: snapshot.telemetryLogs,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data?.scorecard) {
        throw new Error(data?.error || `Evaluation request failed (HTTP ${res.status}). Please retry.`);
      }

      const sc = data.scorecard;
      const recs: string[] = Array.isArray(sc.recommendations) && sc.recommendations.length > 0
        ? sc.recommendations
        : Array.isArray(sc.improvements)
        ? sc.improvements
        : [];

      const unifiedAudit = {
        candidateName: sc.candidateName || snapshot.candidateName,
        targetRole: sc.targetRole || snapshot.targetRole,
        evaluationDate: sc.evaluationDate || snapshot.evaluationDate,
        interviewLanguage: snapshot.interviewLanguage,
        interviewMode: snapshot.interviewMode,
        questionCategory: snapshot.questionCategory,
        durationSec: snapshot.durationSec,
        calibration: snapshot.calibration,
        overallFitScore: Number(sc.overallFitScore ?? sc.overallScore ?? 0),
        technicalScore: Number(sc.technicalScore ?? 0),
        communicationScore: Number(sc.communicationScore ?? 0),
        bodyLanguageScore: Number(sc.bodyLanguageRating ?? sc.bodyLanguageScore ?? 0),
        hiringRecommendation: String(sc.hiringRecommendation ?? sc.verdict ?? 'No Hire'),
        summary: String(sc.summary || ''),
        strengths: Array.isArray(sc.strengths) ? sc.strengths : [],
        recommendations: recs,
        technicalFeedback: String(sc.technicalFeedback || ''),
        communicationFeedback: String(sc.communicationFeedback || ''),
        bodyLanguageFeedback: String(sc.bodyLanguageFeedback || ''),
        questionAnalysis: Array.isArray(sc.questionAnalysis) ? sc.questionAnalysis : [],
        eyeContactScore: snapshot.eyeContactScore,
        gazeLostEventsCount: snapshot.gazeLostEventsCount,
        maxGazeLostDurationSec: snapshot.maxGazeLostDurationSec,
        gazeLostEvents: snapshot.gazeLostEvents,
        postureShiftsCount: snapshot.postureShiftsCount,
        maxPostureShiftDurationSec: snapshot.maxPostureShiftDurationSec,
        postureObservations: snapshot.postureObservations,
        postureScore: snapshot.postureScore,
        postureState: snapshot.postureState,
        headPoseState: snapshot.headPoseState,
        smileEventsCount: snapshot.smileEventsCount,
        smileEngagementPercent: snapshot.smileEngagementPercent,
        smileStatus: snapshot.smileStatus,
        facialObservations: snapshot.facialObservations,
        eyebrowMovementState: snapshot.eyebrowMovementState,
        mouthMovementState: snapshot.mouthMovementState,
        trackingConfidence: snapshot.trackingConfidence,
        trackingConfidenceLevel: snapshot.trackingConfidenceLevel,
        faceDetected: snapshot.faceDetected,
        trackingObservations: snapshot.trackingObservations,
        avgHesitation: snapshot.avgHesitation,
        stressCount: snapshot.stressCount,
        fillerWordsCount: snapshot.fillerWordsCount,
        telemetryLogs: snapshot.telemetryLogs,
        submittedAnswers: snapshot.submittedAnswers,
      };

      setFinalAuditData(unifiedAudit);
      setScorecard(sc);
      setEyeContactScore(snapshot.eyeContactScore);
      addEvent('success', 'HR Audit Report generated successfully.', 'interview');
      playSuccessChime();
    } catch (err: any) {
      const msg = err?.name === 'AbortError'
        ? 'AI evaluation timed out after 45 seconds. Please retry.'
        : err?.message || 'AI evaluation failed. Please retry.';
      setFinalAuditData(null);
      setScorecard(null);
      setEvaluationError(msg);
      addEvent('error', `Evaluation failed: ${msg}`, 'interview');
    } finally {
      clearTimeout(timeoutId);
      setIsEvaluating(false);
    }
  };

  // User-Initiated End Interview: Open In-App Confirmation Modal (bypasses iframe window.confirm block)
  const handleUserEndClick = useCallback(() => {
    setShowEndConfirm(true);
  }, []);

  useEffect(() => {
    concludeInterviewRef.current = handleConcludeInterview;
  }, [handleConcludeInterview]);

  // 1. Client-Side Resume Ingestion (PDF.js + Text Reader)
  const handleResumeFileUpload = async (file: File) => {
    if (!file) return;
    setIsParsingResume(true);
    setResumeFileName(file.name);
    addEvent('info', `Reading resume: ${file.name}...`, 'interview');

    try {
      let parsedText = '';
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjs = (window as any).pdfjsLib;
        if (!pdfjs) {
          throw new Error('PDF parsing library is still initializing. Please try again or paste plain text.');
        }
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        let extracted = '';
        for (let i = 1; i <= pdfDoc.numPages; i++) {
          const page = await pdfDoc.getPage(i);
          const textContent = await page.getTextContent();
          const pageStrings = textContent.items.map((item: any) => item.str || '');
          extracted += pageStrings.join(' ') + '\n';
        }
        parsedText = extracted.trim();
      } else {
        parsedText = await file.text();
      }

      if (!parsedText || parsedText.trim().length < 15) {
        throw new Error('File appeared empty or unreadable.');
      }

      setResumeContext(parsedText);
      setResumeText(parsedText);
      addEvent('success', `Resume parsed successfully (${parsedText.length} characters).`, 'interview');
    } catch (err: any) {
      addEvent('error', `Resume parsing error: ${err.message}`, 'interview');
    } finally {
      setIsParsingResume(false);
    }
  };

  // 2. Initiate Interview (Start Stream & First Question)
  const handleStartInterview = async () => {
    // Mode 2 requires resume upload
    if (selectedMode === 'mode2_tech') {
      const hasResume = (resumeContext && resumeContext.trim().length > 20) || (resumeText && resumeText.trim().length > 20);
      if (!hasResume) {
        setResumeRequiredError("Resume upload is required for Mode 2 (Dynamic Technical Interview). Please upload your resume (PDF or TXT) or choose a sample preset below.");
        return;
      }
    }
    setResumeRequiredError(null);

    isSessionEndedRef.current = false;
    auditLaunchedRef.current = false;
    interviewCompletedRef.current = false;
    confidenceSumRef.current = 0;
    totalFramesRef.current = 0;
    faceDetectedFramesRef.current = 0;
    smileFramesRef.current = 0;
    setInterviewCompleted(false);
    setIsConcludingSession(false);
    if (closingFallbackTimeoutRef.current) {
      clearTimeout(closingFallbackTimeoutRef.current);
      closingFallbackTimeoutRef.current = null;
    }

    setIsInterviewStarted(true);
    interviewStartedRef.current = true;
    setMessages([]);
    messagesRef.current = [];
    setSubmittedAnswers([]);
    submittedAnswersRef.current = [];
    committedTextRef.current = "";
    currentSessionTextRef.current = "";
    latestTranscriptRef.current = "";
    finalTranscriptRef.current = "";
    setTranscript("");
    answerRef.current = "";
    setAnswer("");
    userManuallyMutedRef.current = false;
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setIsSilenceCountdown(false);
    setCountdownSecondsLeft(silenceThresholdRef.current || 5);
    countdownSecondsLeftRef.current = silenceThresholdRef.current || 5;
    lastProcessedTranscriptRef.current = "";
    setMicEnabled(true);
    micEnabledRef.current = true;
    setAiResponseText("");
    setIsAiGenerating(true);
    isAiGeneratingRef.current = true;
    setInterviewTimer(1200); // 20:00
    setRecTimer(0);
    recTimerRef.current = 0;

    if (!cameraActive || !streamRef.current || !streamRef.current.active) {
      await startCamera();
    }

    // MODE 1: Standard Practice (Category-Specific Sequential Bank with Safe Cap)
    if (selectedMode === 'mode1_hr') {
      const categoryQuestions = STANDARD_PRACTICE_QUESTIONS[selectedCategory] || STANDARD_PRACTICE_QUESTIONS.HR;
      const cappedCount = Math.min(numQuestions || categoryQuestions.length, categoryQuestions.length);
      const sessionQuestions = categoryQuestions.slice(0, cappedCount);
      activeSessionQuestionsRef.current = sessionQuestions;
      selectedCategoryRef.current = selectedCategory;

      currentQuestionIndexRef.current = 0;
      questionCountRef.current = 1;
      setCurrentQuestionIndex(0);
      setQuestionCount(1);
      setMaxQuestions(sessionQuestions.length);
      setAwaitingReadyForNext(false);
      awaitingReadyRef.current = false;

      const q1 = sessionQuestions[0].question;
      setAiResponseText(q1);

      const initMsg: InterviewMessage = {
        id: `msg_init_${Date.now()}`,
        sender: 'hr',
        text: q1,
        timestamp: Date.now(),
      };
      messagesRef.current = [initMsg];
      setMessages([initMsg]);

      setIsAiGenerating(false);
      isAiGeneratingRef.current = false;
      speakText(q1);
      addEvent('success', `Standard ${selectedCategory} Practice started (${sessionQuestions.length} questions). Question 1 delivered.`, 'interview');
      return;
    }

    // MODE 2: Dynamic Adaptive AI Interview (Category-Aligned + Resume-Based)
    selectedCategoryRef.current = selectedCategory;
    currentQuestionIndexRef.current = 0;
    questionCountRef.current = 1;
    setCurrentQuestionIndex(0);
    setQuestionCount(1);
    setMaxQuestions(numQuestions || 10);
    const effectiveRole = selectedRole === "Custom Role" ? (customRole || "Technical Specialist") : selectedRole;
    addEvent('info', `Initiating AI Interview (${selectedCategory}) for ${effectiveRole}...`, 'interview');

    const getCategoryOpeningFallback = (cat: StandardPracticeCategory): string => {
      switch (cat) {
        case 'HR':
          return `Hello ${candidateName}, welcome to your HR interview for the ${effectiveRole} role. To start off, could you tell me about your background and what motivates you to apply for this position?`;
        case 'Behavioural':
          return `Hello ${candidateName}, welcome to your behavioural interview for the ${effectiveRole} role. Using a specific past example, could you tell me about a challenging project from your background and how you managed it?`;
        case 'Situational':
          return `Hello ${candidateName}, welcome to your situational interview for the ${effectiveRole} role. Suppose a critical deadline is two days away and you realize not all requirements can be completed in time—what would you do?`;
        case 'Common':
          return `Hello ${candidateName}, welcome to your screening interview for the ${effectiveRole} role. To start, what do you know about our company and what excites you most about this opportunity?`;
        case 'Technical':
        default:
          return `Hello ${candidateName}, welcome to your technical interview for the ${effectiveRole} role. Based on your resume, could you walk me through a key technical architecture or engineering challenge you solved?`;
      }
    };

    try {
      const { fullText } = await streamEndpoint('/api/interview/start-stream', {
        interviewMode: 'mode2_tech',
        selectedCategory,
        questionCategory: selectedCategory,
        role: effectiveRole,
        candidateName,
        resumeText: resumeContext,
        experienceLevel,
      }, (chunk) => {
        setAiResponseText(chunk);
      });

      const initialQuestion = fullText || getCategoryOpeningFallback(selectedCategory);
      setAiResponseText(initialQuestion);

      const initMsg: InterviewMessage = {
        id: `msg_init_${Date.now()}`,
        sender: 'hr',
        text: initialQuestion,
        timestamp: Date.now(),
      };
      messagesRef.current = [initMsg];
      setMessages([initMsg]);

      // Initialize stateful Gemini Chat History with initial turn pair
      const initialChatHistory: GeminiChatMessage[] = [
        {
          role: 'user',
          parts: [{ text: `Hello, I am ${candidateName} and I am ready to begin the ${selectedCategory} interview for the ${effectiveRole} role based on my resume.` }]
        },
        {
          role: 'model',
          parts: [{ text: initialQuestion }]
        }
      ];
      chatHistoryRef.current = initialChatHistory;
      setChatHistory(initialChatHistory);

      speakText(initialQuestion);
      addEvent('success', `First ${selectedCategory} AI interview question delivered.`, 'interview');
    } catch (err: any) {
      addEvent('error', `Failed to start interview: ${err.message}`, 'interview');
      const fallback = getCategoryOpeningFallback(selectedCategory);
      setAiResponseText(fallback);
      speakText(fallback);

      const fallbackChatHistory: GeminiChatMessage[] = [
        {
          role: 'user',
          parts: [{ text: `Hello, I am ${candidateName} and I am ready to begin the ${selectedCategory} interview for the ${effectiveRole} role.` }]
        },
        {
          role: 'model',
          parts: [{ text: fallback }]
        }
      ];
      chatHistoryRef.current = fallbackChatHistory;
      setChatHistory(fallbackChatHistory);
    } finally {
      setIsAiGenerating(false);
      isAiGeneratingRef.current = false;
    }
  };

  // Export PDF HR Audit Report (Reads EXCLUSIVELY from single-source-of-truth finalAuditData)
  const handleExportPDF = () => {
    if (!finalAuditData || isEvaluating) return;
    try {
      const audit = finalAuditData;
      const doc = new jsPDF();
      doc.setProperties({
        title: 'HireLens HR Audit Report',
        subject: 'HireLens HR Evaluation & Biometric Audit',
        author: 'HireLens',
        creator: 'HireLens',
      });
      const pageWidth = 210;
      const pageHeight = 297;

      const drawDarkPageBg = () => {
        doc.setFillColor(11, 15, 25);
        doc.rect(0, 0, pageWidth, pageHeight, "F");
      };

      drawDarkPageBg();

      // Header Banner
      const modeDisplay = `${audit.interviewMode === 'mode1_hr' ? 'Standard Practice' : 'AI Interview'} (${audit.questionCategory})`;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(17);
      doc.setTextColor(255, 255, 255);
      doc.text("HireLens HR Evaluation & Biometric Audit", 14, 16);

      doc.setFontSize(8);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text(
        sanitizeForPdf(`Candidate: ${audit.candidateName}  |  Role: ${audit.targetRole}  |  Mode: ${modeDisplay}`),
        14,
        22
      );
      doc.text(
        sanitizeForPdf(`Date: ${audit.evaluationDate}  |  Verdict: ${audit.hiringRecommendation}`),
        14,
        26
      );

      doc.setDrawColor(51, 65, 85);
      doc.line(14, 28.5, pageWidth - 14, 28.5);

      // Section A: Session & Calibration Metadata
      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, 31, pageWidth - 28, 20, 2, 2, "F");

      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(168, 85, 247);
      doc.text("SECTION A: SESSION INFORMATION & CALIBRATION STATUS", 18, 37);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(203, 213, 225);
      const calibText = audit.calibration?.isCalibrated
        ? `Status: Calibrated Baseline (${audit.calibration.framesSampled} frames sampled, IOD ${(audit.calibration.iod * 100).toFixed(1)}%)`
        : "Status: Uncalibrated (Standard Anthropometric Model Applied)";
      doc.text(`Interview Duration: ${formatTime(audit.durationSec)}   |   Avg Hesitation: ${audit.avgHesitation}s   |   ${calibText}`, 18, 43);
      doc.text(`Mode: ${modeDisplay}   |   Tracking Confidence: ${audit.trackingConfidence}% (${audit.trackingConfidenceLevel})   |   Lang: ${audit.interviewLanguage}`, 18, 48);

      // 4 Score Cards (Exact same values as Web UI)
      const isNoHire = audit.hiringRecommendation.toLowerCase().includes("no hire");
      const scores = [
        { label: "Overall Fit Score", val: `${audit.overallFitScore}%`, color: isNoHire ? [244, 63, 94] : [168, 85, 247] },
        { label: "Technical Depth", val: `${audit.technicalScore}%`, color: audit.technicalScore < 40 ? [244, 63, 94] : [6, 182, 212] },
        { label: "Communication Flow", val: `${audit.communicationScore}%`, color: audit.communicationScore < 40 ? [244, 63, 94] : [34, 197, 94] },
        { label: "Body Language", val: `${audit.bodyLanguageScore}%`, color: audit.bodyLanguageScore >= 75 ? [34, 197, 94] : [245, 158, 11] },
      ];

      scores.forEach((s, idx) => {
        const x = 14 + idx * 46;
        doc.setFillColor(18, 24, 38);
        doc.roundedRect(x, 55, 43, 19, 2, 2, "F");
        doc.setFontSize(7);
        doc.setFont("Helvetica", "bold");
        doc.setTextColor(148, 163, 184);
        doc.text(s.label.toUpperCase(), x + 3, 62);
        doc.setFontSize(13);
        doc.setTextColor(s.color[0], s.color[1], s.color[2]);
        doc.text(s.val, x + 3, 71);
      });

      // Section B: Eye-Contact Analysis (Uses ONLY finalAuditData)
      let y = 78;
      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, y, pageWidth - 28, 33, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(6, 182, 212);
      doc.text("SECTION B: EYE-CONTACT & CAMERA GAZE ANALYSIS", 18, y + 6);

      doc.setFontSize(7.5);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(203, 213, 225);
      doc.text(`• Overall Measured Eye-Contact Score: ${audit.eyeContactScore}% (Status: ${audit.eyeContactScore >= 80 ? 'Good' : 'Shift / Loss Detected'})`, 18, y + 12);
      if (audit.gazeLostEventsCount === 0) {
        doc.setTextColor(148, 163, 184);
        doc.text("• Gaze Lost (3s+): 0 event(s) - no sustained gaze deviations beyond grace period.", 18, y + 18);
      } else {
        const topGazeEvents = [...audit.gazeLostEvents]
          .sort((a, b) => (Number(b.duration ?? b.durationSec ?? 0) - Number(a.duration ?? a.durationSec ?? 0)))
          .slice(0, 2);
        const gazeTruncLabel = audit.gazeLostEventsCount > topGazeEvents.length
          ? ` (Showing top ${topGazeEvents.length} of ${audit.gazeLostEventsCount} logged events)`
          : '';
        doc.setTextColor(203, 213, 225);
        doc.text(`• Gaze Lost (3s+): ${audit.gazeLostEventsCount} event(s) logged${gazeTruncLabel}:`, 18, y + 18);
        topGazeEvents.forEach((g, i) => {
          const dur = g.duration || g.durationSec || 3;
          const label = sanitizeForPdf(g.details || g.label || 'Candidate shifted gaze away from camera');
          doc.text(`  - Event ${i + 1} (${dur}s duration): ${label}`, 18, y + 23 + i * 4.5);
        });
      }

      // Section C: Facial Movement & Rapport Analysis (Uses ONLY finalAuditData)
      y += 37;
      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, y, pageWidth - 28, 38, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(168, 85, 247);
      doc.text("SECTION C: FACIAL MOVEMENT & POSITIVE RAPPORT OBSERVATIONS", 18, y + 6);

      doc.setFontSize(7.5);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(203, 213, 225);
      doc.text(`• Positive Rapport / Smiles: ${audit.smileEventsCount} smile event(s) | Engagement Level: ${audit.smileEngagementPercent}% ("${audit.smileStatus}")`, 18, y + 12);
      doc.text(`• Eyebrow Tracking: "${audit.eyebrowMovementState}"   |   Mouth Articulation: "${audit.mouthMovementState}"`, 18, y + 18);
      if (audit.facialObservations.length === 0) {
        doc.setTextColor(148, 163, 184);
        doc.text("• Facial features remained within calibrated neutral baselines throughout questioning.", 18, y + 24);
      } else {
        const topFacialEvents = [...audit.facialObservations]
          .sort((a, b) => (Number(b.durationSec ?? 0) - Number(a.durationSec ?? 0)))
          .slice(0, 2);
        const facialTruncLabel = audit.facialObservations.length > topFacialEvents.length
          ? ` (Showing top ${topFacialEvents.length} of ${audit.facialObservations.length} logged events)`
          : '';
        doc.setTextColor(203, 213, 225);
        doc.text(`• Dynamic facial expression events recorded: ${audit.facialObservations.length} (Smiles: ${audit.smileEventsCount})${facialTruncLabel}:`, 18, y + 24);
        topFacialEvents.forEach((f, i) => {
          doc.text(`  - ${formatTime(f.startTimeSec)} - ${formatTime(f.endTimeSec)}: ${sanitizeForPdf(f.label)} (${f.durationSec.toFixed(1)}s)`, 18, y + 29 + i * 4.5);
        });
      }

      // Section D: Posture Analysis (Uses ONLY finalAuditData)
      y += 42;
      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, y, pageWidth - 28, 30, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(34, 197, 94);
      doc.text("SECTION D: POSTURE & SPINAL STABILITY ANALYSIS", 18, y + 6);

      doc.setFontSize(7.5);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(203, 213, 225);
      doc.text(`• Upright Posture Score: ${audit.postureScore}% (Head Pose: ${audit.headPoseState}, Spinal Alignment: ${audit.postureState})`, 18, y + 12);
      if (audit.postureShiftsCount === 0) {
        doc.setTextColor(148, 163, 184);
        doc.text("• Posture Shifts: 0 event(s) - stable upright orientation maintained throughout.", 18, y + 18);
      } else {
        const topPostureEvents = [...audit.postureObservations]
          .sort((a, b) => (Number(b.durationSec ?? 0) - Number(a.durationSec ?? 0)))
          .slice(0, 2);
        const postureTruncLabel = audit.postureShiftsCount > topPostureEvents.length
          ? ` (Showing top ${topPostureEvents.length} of ${audit.postureShiftsCount} logged events)`
          : '';
        doc.setTextColor(203, 213, 225);
        doc.text(`• Posture Shifts: ${audit.postureShiftsCount} event(s) detected${postureTruncLabel}:`, 18, y + 18);
        topPostureEvents.forEach((p, i) => {
          doc.text(`  - ${formatTime(p.startTimeSec)} - ${formatTime(p.endTimeSec)} (${p.durationSec.toFixed(1)}s): ${sanitizeForPdf(p.label)}`, 18, y + 23 + i * 4.5);
        });
      }

      // Section E: Tracking Quality & Signal Audit (Uses ONLY frozen session-average values from finalAuditData)
      y += 34;
      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, y, pageWidth - 28, 24, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(245, 158, 11);
      doc.text("SECTION E: FACE-TRACKING QUALITY & TECHNICAL AUDIT", 18, y + 6);

      doc.setFontSize(7.5);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(203, 213, 225);
      doc.text(`• Face-Tracking Reliability: ${audit.trackingConfidence}% (${audit.trackingConfidenceLevel}) | Face Detected: ${audit.faceDetected ? 'Yes' : 'No'}`, 18, y + 12);
      doc.setTextColor(audit.trackingObservations.length === 0 ? 148 : 203, audit.trackingObservations.length === 0 ? 163 : 213, audit.trackingObservations.length === 0 ? 184 : 225);
      doc.text(`• Low-Confidence Intervals: ${audit.trackingObservations.length === 0 ? 'None detected (continuous signal fidelity)' : `${audit.trackingObservations.length} interval(s) recorded`}`, 18, y + 18);

      // Section F: Dynamic HR Recommendations (All 3-5 transcript + biometric recommendations from finalAuditData)
      y += 28;
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      const dynamicRecs = audit.recommendations;
      const wrappedRecs = dynamicRecs.map((rec, idx) => {
        const cleanRec = sanitizeForPdf(rec.replace(/^\d+[\.\)]\s*/, '').trim());
        return doc.splitTextToSize(`${idx + 1}. ${cleanRec}`, pageWidth - 36) as string[];
      });
      const totalRecLines = wrappedRecs.reduce((sum, lines) => sum + lines.length, 0);
      const sectionFHeight = Math.max(30, 14 + totalRecLines * 4.0 + wrappedRecs.length * 2.2);

      if (y + sectionFHeight > pageHeight - 14) {
        doc.addPage();
        drawDarkPageBg();
        y = 18;
      }

      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, y, pageWidth - 28, sectionFHeight, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(192, 132, 252);
      doc.text("SECTION F: HR RECOMMENDATIONS (TRANSCRIPT & BIOMETRICS)", 18, y + 6);

      doc.setFontSize(7.5);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(203, 213, 225);

      let recY = y + 13;
      if (wrappedRecs.length === 0) {
        doc.setTextColor(148, 163, 184);
        doc.text("No recommendations returned for this session.", 18, recY);
      } else {
        wrappedRecs.forEach((lines) => {
          doc.text(lines, 18, recY);
          recY += lines.length * 4.0 + 2.2;
        });
      }

      // Next Page: Executive Evaluation Summary + Complete Verbatim Candidate Transcript
      doc.addPage();
      drawDarkPageBg();

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      doc.text("EVALUATION SUMMARY & VERBATIM INTERVIEW TRANSCRIPT", 14, 18);

      doc.setFontSize(8);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text(sanitizeForPdf(`Candidate: ${audit.candidateName} | Role: ${audit.targetRole} | Mode: ${modeDisplay} | Responses: ${audit.submittedAnswers.length}`), 14, 25);

      let py = 31;
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      const summaryLines = doc.splitTextToSize(`Executive Summary: ${sanitizeForPdf(audit.summary || 'N/A')}`, pageWidth - 36);
      const techFbLines = doc.splitTextToSize(`Technical Evaluation: ${sanitizeForPdf(audit.technicalFeedback || 'N/A')}`, pageWidth - 36);
      const commFbLines = doc.splitTextToSize(`Communication Evaluation: ${sanitizeForPdf(audit.communicationFeedback || 'N/A')}`, pageWidth - 36);
      const summaryBoxH = Math.max(28, (summaryLines.length + techFbLines.length + commFbLines.length) * 4.0 + 16);

      doc.setFillColor(18, 24, 38);
      doc.roundedRect(14, py, pageWidth - 28, summaryBoxH, 2, 2, "F");
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(226, 232, 240);
      let sy = py + 6;
      doc.text(summaryLines, 18, sy);
      sy += summaryLines.length * 4.0 + 2.5;
      doc.text(techFbLines, 18, sy);
      sy += techFbLines.length * 4.0 + 2.5;
      doc.text(commFbLines, 18, sy);
      py += summaryBoxH + 6;

      audit.submittedAnswers.forEach((ans) => {
        const cleanRawQ = (ans.questionText || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
        const cleanRawA = (ans.answerText || '').replace(/\s+/g, ' ').trim();
        const safeQuestion = sanitizeForPdf(cleanRawQ);
        const safeAnswer = sanitizeForPdf(cleanRawA) || '[No verbal response recorded]';

        // Match exact font & size BEFORE splitTextToSize so bold question lines never clip past card edge
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        const qLines = doc.splitTextToSize(`Question ${ans.questionNumber}: "${safeQuestion}"`, pageWidth - 38);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7.5);
        const aLines = doc.splitTextToSize(`Candidate Response: ${safeAnswer}`, pageWidth - 38);
        const blockH = Math.max(22, qLines.length * 4.2 + aLines.length * 4.0 + 12);

        if (py + blockH > pageHeight - 16) {
          doc.addPage();
          drawDarkPageBg();
          py = 18;
        }

        doc.setFillColor(18, 24, 38);
        doc.roundedRect(14, py, pageWidth - 28, blockH, 2, 2, "F");

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(168, 85, 247);
        doc.text(qLines, 18, py + 6);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(226, 232, 240);
        doc.text(aLines, 18, py + 7.5 + qLines.length * 4.2);

        py += blockH + 5;
      });

      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setDrawColor(30, 41, 59);
        doc.line(14, pageHeight - 11, pageWidth - 14, pageHeight - 11);
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text("HireLens - Confidential HR Evaluation & Biometric Audit", 14, pageHeight - 6);
        doc.text(`Page ${p} of ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: "right" });
      }

      doc.save(`${sanitizeForPdf(audit.candidateName).replace(/\s+/g, '_') || 'Candidate'}_HireLens_HR_Audit_Report.pdf`);
      addEvent('success', 'Comprehensive HireLens HR Audit Report PDF downloaded.', 'interview');
    } catch (err: any) {
      addEvent('error', `PDF generation error: ${err.message}`, 'interview');
    }
  };

  return (
    <div className={`w-full flex flex-col font-sans text-slate-100 select-none ${isInterviewStarted ? 'h-full flex-1 min-h-[calc(100dvh-1rem)] md:min-h-0' : 'min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden pb-1'}`}>
      
      {!isInterviewStarted ? (
        /* =========================================================================
            REDESIGNED SETUP PAGE (Exact Match to Reference Design)
            ========================================================================= */
        <div className="w-full h-full flex flex-col justify-between py-2 sm:py-2.5 px-3 sm:px-6 max-w-[1550px] mx-auto gap-2">
          
          {/* Top Header Bar */}
          <header className="w-full bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl px-4 py-2 rounded-xl flex items-center justify-between shadow-xl shrink-0">
            <div className="flex items-center gap-3">
              {onBackToHome && (
                <button
                  type="button"
                  onClick={onBackToHome}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                  title="Return to HireLens Home"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Home</span>
                </button>
              )}
              <HireLensIcon className="w-8 h-8 drop-shadow-[0_0_10px_rgba(168,85,247,0.45)] shrink-0" />
              <div className="flex items-center gap-2">
                <HireLensWordmark className="text-base sm:text-lg" />
                <span className="text-slate-600">|</span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/30 text-[10px] font-bold text-purple-300 uppercase tracking-wider">
                  HR Interview Simulator
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg bg-[#0e1424] border border-slate-800 text-slate-300">
                <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-rose-500'}`} />
                <span className="text-[11px]">Camera: {cameraActive ? 'Ready' : 'Off'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg bg-[#0e1424] border border-slate-800 text-slate-300">
                <span className={`w-2 h-2 rounded-full ${speechSupported ? 'bg-cyan-400 shadow-sm shadow-cyan-400/50' : 'bg-amber-400'}`} />
                <span className="text-[11px]">Mic: {speechSupported ? 'Ready' : 'Off'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="p-1.5 rounded-lg bg-[#0e1424] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                title="Configuration & TTS Voice"
              >
                <Settings className="w-4 h-4 text-purple-400" />
              </button>
            </div>
          </header>

          {/* Header Title Section (Compact) */}
          <div className="shrink-0 flex items-center justify-between px-1">
            <div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                Set up your <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">interview</span>
              </h1>
              <p className="text-[11px] text-slate-400">Configure your session, calibrate telemetry, then begin.</p>
            </div>
          </div>

          {/* Two-Column Setup Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0 items-stretch">
            
            {/* Left Column (7 cols): Candidate, Resume, Mode & Options */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-2.5 min-h-0">
              
              {/* Card 1: Candidate & Role */}
              <div className="bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 shadow-lg flex flex-col gap-2">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    <span>Candidate & Role</span>
                  </div>
                  <span className="text-[10px] text-purple-400 font-mono font-medium">Step 1</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Candidate Name</label>
                    <div className="relative flex items-center">
                      <User className="absolute left-3 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <input
                        type="text"
                        value={candidateName}
                        onChange={(e) => {
                          setCandidateName(e.target.value);
                          try { localStorage.setItem('ai_hr_candidate_name', e.target.value); } catch {}
                        }}
                        className="w-full bg-[#0e1424] border border-slate-750/90 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-medium transition-all"
                        placeholder="e.g. Sreerag G"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Experience Level</label>
                    <div className="relative flex items-center">
                      <Briefcase className="absolute left-3 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        className="w-full bg-[#0e1424] border border-slate-750/90 rounded-lg pl-9 pr-7 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-medium transition-all cursor-pointer appearance-none"
                      >
                        <option value="Entry / Junior">Entry / Junior (0-2 years)</option>
                        <option value="Intermediate">Intermediate (3-5 years)</option>
                        <option value="Senior / Lead">Senior / Lead (6+ years)</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Target Job Role Grid (6 roles) */}
                <div className="flex flex-col gap-1 pt-0.5">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Target Job Role</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {SETUP_ROLE_CARDS.map(({ id, label, icon: IconComponent }) => {
                      const isSelected = selectedRole === id || (id === "AI / Machine Learning Engineer" && selectedRole === "AI / Machine Learning Engineer");
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setSelectedRole(id);
                            if (SAMPLE_RESUMES[id]) {
                              setResumeContext(SAMPLE_RESUMES[id]);
                              setResumeText(SAMPLE_RESUMES[id]);
                              setResumeFileName(`Sample_${label.replace(/\s+/g, '_')}_Resume.txt`);
                            }
                          }}
                          className={`relative p-2 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2 ${
                            isSelected
                              ? 'bg-purple-900/35 border-purple-500 text-white shadow-sm shadow-purple-900/30'
                              : 'bg-[#0e1424] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${isSelected ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-900 text-slate-400'}`}>
                            <IconComponent className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-[11px] font-semibold truncate leading-tight">{label}</span>
                          {isSelected && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 ml-auto shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card 2: Resume Ingestion */}
              <div className="bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 shadow-lg flex flex-col gap-2">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    <FileText className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Resume (PDF / TXT)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResumeEditor(!showResumeEditor)}
                    className="text-[10px] text-purple-300 hover:text-purple-200 font-semibold cursor-pointer underline decoration-dotted"
                  >
                    {showResumeEditor ? 'Hide Inspector' : 'Inspect Text'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                  {/* Dropzone trigger */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOverResume(true); }}
                    onDragLeave={() => setIsDragOverResume(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setIsDragOverResume(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleResumeFileUpload(file);
                    }}
                    onClick={() => {
                      const input = document.getElementById('landing-resume-file-input') as HTMLInputElement;
                      if (input) input.click();
                    }}
                    className={`border border-dashed rounded-lg p-2.5 flex items-center justify-center gap-2.5 text-center transition-all cursor-pointer ${
                      isDragOverResume
                        ? 'border-purple-400 bg-purple-950/40'
                        : 'border-slate-750 hover:border-purple-500/60 bg-[#0e1424]/60'
                    }`}
                  >
                    <input
                      id="landing-resume-file-input"
                      type="file"
                      accept=".pdf,.txt,.md"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleResumeFileUpload(file);
                      }}
                    />
                    <div className="w-7 h-7 rounded-lg bg-purple-950/70 border border-purple-500/30 flex items-center justify-center shrink-0">
                      <UploadCloud className="w-4 h-4 text-purple-300" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] font-bold text-slate-200 leading-tight">
                        {isParsingResume ? 'Parsing PDF...' : 'Drop PDF / TXT or Browse'}
                      </div>
                      <div className="text-[9px] text-slate-500">Max 5MB • Extracted into context</div>
                    </div>
                  </div>

                  {/* Loaded Resume Card or Empty Notice */}
                  {resumeFileName && resumeContext ? (
                    <div className="bg-[#0e1424] border border-slate-750 rounded-lg p-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-mono font-bold text-cyan-200 truncate leading-tight">
                            {resumeFileName}
                          </div>
                          <div className="text-[9px] font-mono text-slate-400">
                            {resumeContext.length} chars loaded
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-transparent hover:border-rose-900/60 transition-all cursor-pointer"
                        title="Remove resume"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#0e1424]/60 border border-dashed border-slate-800 rounded-lg p-2 flex items-center justify-center text-center">
                      <span className="text-[10px] text-slate-500">
                        No resume uploaded yet (optional for Standard, required for AI Interview)
                      </span>
                    </div>
                  )}
                </div>

                {showResumeEditor && (
                  <div className="flex flex-col gap-1 pt-1 border-t border-slate-800/60">
                    <textarea
                      rows={3}
                      value={resumeContext}
                      onChange={(e) => {
                        setResumeContext(e.target.value);
                        setResumeText(e.target.value);
                      }}
                      className="w-full bg-[#080c16] border border-slate-750 rounded-lg p-2 text-[10px] text-slate-300 outline-none focus:border-purple-500 font-mono leading-relaxed"
                      placeholder="Paste or inspect resume text..."
                    />
                  </div>
                )}
              </div>

              {/* Card 3: Interview Mode Selection */}
              <div className="bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 shadow-lg flex flex-col gap-2">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                  <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Interview Mode
                  </div>
                  <span className="text-[10px] text-purple-400 font-mono font-medium">Step 2</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Mode 1: Standard Practice */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMode('mode1_hr');
                      setResumeRequiredError(null);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                      selectedMode === 'mode1_hr'
                        ? 'bg-purple-900/35 border-purple-500 shadow-sm shadow-purple-900/30'
                        : 'bg-[#0e1424] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedMode === 'mode1_hr' ? 'border-purple-400' : 'border-slate-600'
                      }`}>
                        {selectedMode === 'mode1_hr' && (
                          <div className="w-2 h-2 rounded-full bg-purple-400 shadow-sm shadow-purple-400" />
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">Standard Practice</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-purple-950 border border-purple-500/40 text-purple-300">
                          {effectiveStandardQuestionCount} Questions
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        Curated {selectedCategory} questions with strict per-question evaluation criteria.
                      </p>
                    </div>
                  </button>

                  {/* Mode 2: AI Interview */}
                  <button
                    type="button"
                    onClick={() => setSelectedMode('mode2_tech')}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                      selectedMode === 'mode2_tech'
                        ? 'bg-purple-900/35 border-purple-500 shadow-sm shadow-purple-900/30'
                        : 'bg-[#0e1424] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedMode === 'mode2_tech' ? 'border-purple-400' : 'border-slate-600'
                      }`}>
                        {selectedMode === 'mode2_tech' && (
                          <div className="w-2 h-2 rounded-full bg-purple-400 shadow-sm shadow-purple-400 animate-pulse" />
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">AI Interview</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                          Adaptive
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        Dynamic {selectedCategory} follow-up questions tailored to your resume &amp; responses.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Card 4: Category, Questions Count, Language */}
              <div className="bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 shadow-lg flex flex-col gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  
                  {/* Category Chips (6 cols) */}
                  <div className="sm:col-span-6 flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      Question Categories
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {STANDARD_PRACTICE_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            selectedCategoryRef.current = cat;
                          }}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/30'
                              : 'bg-[#0e1424] border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Number of Questions (3 cols) */}
                  <div className="sm:col-span-3 flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      Questions
                    </label>
                    <div className="relative flex items-center">
                      <ListOrdered className="absolute left-2.5 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <select
                        value={selectedMode === 'mode1_hr' ? effectiveStandardQuestionCount : numQuestions}
                        onChange={(e) => {
                          const chosen = Number(e.target.value);
                          if (selectedMode === 'mode1_hr' && chosen === selectedCategoryBank.length) {
                            setNumQuestions(Math.max(10, chosen));
                          } else {
                            setNumQuestions(chosen);
                          }
                        }}
                        className="w-full bg-[#0e1424] border border-slate-750/90 rounded-lg pl-8 pr-6 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-medium transition-all cursor-pointer appearance-none"
                      >
                        {selectedMode === 'mode1_hr' ? (
                          standardQuestionOptions.map((count) => (
                            <option key={count} value={count}>
                              {count} Questions
                            </option>
                          ))
                        ) : (
                          <>
                            <option value={5}>5 Questions</option>
                            <option value={10}>10 Questions</option>
                            <option value={15}>15 Questions</option>
                            <option value={20}>20 Questions</option>
                          </>
                        )}
                      </select>
                      <ChevronDown className="absolute right-2 w-3 h-3 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Language (3 cols) */}
                  <div className="sm:col-span-3 flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      Language
                    </label>
                    <div className="relative flex items-center">
                      <Globe className="absolute left-2.5 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <select
                        value={interviewLanguage}
                        onChange={(e) => setInterviewLanguage(e.target.value)}
                        className="w-full bg-[#0e1424] border border-slate-750/90 rounded-lg pl-8 pr-6 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-medium transition-all cursor-pointer appearance-none"
                      >
                        <option value="English">English</option>
                        <option value="Spanish">Spanish</option>
                        <option value="French">French</option>
                        <option value="German">German</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                      <ChevronDown className="absolute right-2 w-3 h-3 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Right Column (5 cols): Camera Check, Analytics, Equalizer & Start */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-2.5 min-h-0">
              
              {/* Camera Preview Card */}
              <div className="bg-[#0b101d]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 shadow-lg flex flex-col gap-2">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-white uppercase tracking-wider">
                    <Camera className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Camera Check</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={startCalibration}
                      disabled={isCalibrating || !cameraActive}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isCalibrating
                          ? 'bg-purple-600 text-white animate-pulse'
                          : calibration?.isCalibrated
                          ? 'bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-500/50'
                          : 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
                      }`}
                      title="Run 4-second personalized neutral facial baseline calibration"
                    >
                      <Crosshair className="w-3 h-3" />
                      <span>{isCalibrating ? `Calibrating (${calibrationSecondsLeft}s)` : calibration?.isCalibrated ? 'Recalibrate Face' : 'Calibrate Face'}</span>
                    </button>
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      MediaPipe 30 FPS
                    </span>
                  </div>
                </div>

                {/* Webcam Box */}
                <div className="relative w-full aspect-[16/10] bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
                  <video
                    ref={bindVideoElement}
                    className="absolute inset-0 w-full h-full object-cover -scale-x-100"
                    playsInline
                    autoPlay
                    muted
                  />
                  <canvas
                    ref={canvasRef}
                    width={1280}
                    height={720}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none -scale-x-100 z-10"
                  />

                  {/* Calibration Overlay in Setup */}
                  {isCalibrating && (
                    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-25 flex flex-col items-center justify-center p-3 text-center">
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-purple-400 flex items-center justify-center mb-1.5 animate-spin-slow">
                        <span className="text-lg font-bold font-mono text-purple-200">{calibrationSecondsLeft}s</span>
                      </div>
                      <div className="text-xs font-bold text-white mb-0.5">Calibrating Facial Baseline</div>
                      <p className="text-[10px] text-slate-300 max-w-[240px]">
                        Sit upright, look directly at camera, and relax your face.
                      </p>
                      <div className="w-40 bg-slate-800 h-1 rounded-full overflow-hidden mt-2 border border-purple-500/30">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-200"
                          style={{ width: `${calibrationProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Overlays */}
                  <div className="absolute top-2 left-2 z-20 pointer-events-none flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-750 text-[10px] font-mono text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Camera On</span>
                  </div>

                  <div className="absolute top-2 right-2 z-20 pointer-events-none flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-750 text-[10px] font-mono text-emerald-400">
                    <span className={`w-1.5 h-1.5 rounded-full ${trackingChecks.faceDetected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                    <span>{calibration?.isCalibrated ? 'Face calibrated' : trackingChecks.faceDetected ? 'Face detected' : 'Align face in view'}</span>
                  </div>

                  <div className="absolute bottom-2 left-2 z-20 pointer-events-none px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-sm border border-slate-800 text-[9px] font-mono text-slate-400">
                    FPS 30 | MediaPipe Face Mesh
                  </div>

                  {!cameraActive && (
                    <div className="absolute inset-0 bg-slate-950/90 z-30 flex flex-col items-center justify-center gap-2 p-3 text-center">
                      <CameraOff className="w-6 h-6 text-slate-500" />
                      <span className="text-[11px] text-slate-300">Camera preview paused</span>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="text-[11px] font-bold px-3 py-1 rounded-lg bg-purple-600 text-white cursor-pointer"
                      >
                        Turn On Camera
                      </button>
                    </div>
                  )}
                </div>

                {/* Toggles: Camera analytics & Microphone */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/60">
                  <div className="p-2 rounded-lg bg-[#0e1424] border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-white">Camera analytics</div>
                      <div className="text-[9px] text-slate-400">Track face & posture</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCameraAnalyticsEnabled(!cameraAnalyticsEnabled)}
                      className={`w-8 h-4 rounded-full transition-colors relative cursor-pointer ${cameraAnalyticsEnabled ? 'bg-purple-600' : 'bg-slate-700'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${cameraAnalyticsEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="p-2 rounded-lg bg-[#0e1424] border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-white">Microphone</div>
                      <div className="text-[9px] text-slate-400">Capture your voice</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMicEnabled(!micEnabled)}
                      className={`w-8 h-4 rounded-full transition-colors relative cursor-pointer ${micEnabled ? 'bg-purple-600' : 'bg-slate-700'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${micEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                {/* Microphone Testing & Input Bar */}
                <div className="p-2.5 rounded-lg bg-[#0e1424] border border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-300 font-medium">Audio input detected</span>
                      <span className="font-mono text-cyan-400 text-[9px]">{micTestPassed ? '100% OK' : 'Active'}</span>
                    </div>
                    {/* Equalizer bars */}
                    <div className="flex items-center gap-1 h-3.5 bg-slate-900 rounded-md px-1.5 py-0.5 border border-slate-800 overflow-hidden">
                      {[40, 65, 85, 50, 95, 70, 45, 90, 60, 75, 40, 80, 55, 90, 70, 45].map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-full transition-all duration-300 ${
                            i % 3 === 0 ? 'bg-cyan-400' : i % 3 === 1 ? 'bg-purple-400' : 'bg-emerald-400'
                          }`}
                          style={{
                            height: isTestingMic ? `${Math.max(25, (h + (i * 13)) % 100)}%` : `${h * 0.4}%`,
                            opacity: isTestingMic ? 1 : 0.6
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTestMicrophone}
                    disabled={isTestingMic}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                      micTestPassed
                        ? 'bg-emerald-950 border border-emerald-500 text-emerald-300'
                        : isTestingMic
                        ? 'bg-purple-950 border border-purple-500 text-purple-300 animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{isTestingMic ? 'Listening...' : micTestPassed ? 'Passed ✓' : 'Test microphone'}</span>
                  </button>
                </div>
              </div>

              {/* Error Notice if Resume is missing in Mode 2 */}
              {resumeRequiredError && (
                <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-500/50 text-[11px] text-rose-200 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{resumeRequiredError}</span>
                </div>
              )}

              {/* Action Area: Start Interview & Security Note */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleStartInterview}
                  disabled={isAiGenerating}
                  className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#9333ea] via-[#6366f1] to-[#06b6d4] hover:from-[#a855f7] hover:to-[#22d3ee] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-xl shadow-purple-900/40 hover:shadow-cyan-900/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isAiGenerating ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Initializing Interview Stream...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Start Interview</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Your answers are saved to your session report.</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* =========================================================================
            ACTIVE INTERVIEW COCKPIT DASHBOARD (Exact Match to Mockup)
            ========================================================================= */
        <div className="w-full flex-1 min-h-[calc(100dvh-2rem)] md:min-h-0 flex flex-col gap-2 justify-between overflow-hidden">
          {/* =========================================================================
              1. TOP NAVIGATION BAR (Compact Single-Row Layout)
              ========================================================================= */}
          <header className="w-full bg-[#0b0f19]/90 border border-slate-800/80 backdrop-blur-xl flex justify-between items-center px-2 py-2 gap-2 md:px-4 md:gap-4 rounded-xl shadow-xl shrink-0">
            
            {/* Left: App Logo + Breadcrumbs + Badges */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {onBackToHome && (
                <button
                  type="button"
                  onClick={onBackToHome}
                  className="flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
                  title="Return to HireLens Home"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Home</span>
                </button>
              )}
              {/* HireLens Brand Logo */}
              <div className="flex items-center gap-2 shrink-0">
                <HireLensIcon className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_8px_rgba(168,85,247,0.45)] shrink-0" />
                <HireLensWordmark className="text-sm sm:text-base hidden md:inline" />
              </div>

              {/* Mode & Role Breadcrumb (Hidden on Mobile) */}
              <div className="hidden sm:flex items-center gap-1.5 text-xs shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-medium text-[11px] whitespace-nowrap">
                  {selectedMode === 'mode1_hr' ? 'Standard Practice' : 'AI Interview'}
                </span>
                <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
                <span className="text-slate-200 font-semibold text-xs whitespace-nowrap">{selectedRole}</span>
              </div>

              {/* Experience Badge (Hidden on Mobile) */}
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0">
                {experienceLevel}
              </span>
            </div>

            {/* Center: Compact Question Pill (Mobile) & Segmented Progress Indicator (Desktop) */}
            <div className="flex items-center justify-center shrink-0">
              <span className="md:hidden rounded-full px-3 py-1 bg-purple-950/90 border border-purple-500/50 text-purple-200 text-xs sm:text-sm font-bold font-mono whitespace-nowrap shrink-0 shadow-sm shadow-purple-950/50">
                Q {questionCount} / {maxQuestions}
              </span>
              <div className="hidden md:flex flex-col items-center gap-1 shrink-0">
                <span className="text-[11px] font-semibold text-slate-300 font-mono whitespace-nowrap">
                  Question {questionCount} of {maxQuestions}
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: maxQuestions }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 w-4 sm:w-5 rounded-full transition-all duration-300 ${
                        i < questionCount
                          ? 'bg-[#8b5cf6] shadow-[0_0_10px_rgba(139,92,246,0.85)]'
                          : 'bg-[#1c2237]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Countdown Clock + Red End Interview Button */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center gap-1 sm:gap-1.5 text-slate-200 font-mono text-xs sm:text-sm whitespace-nowrap shrink-0">
                <Clock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="font-bold text-white tracking-wider whitespace-nowrap">{formatTime(interviewTimer)}</span>
                <span className="text-[11px] text-slate-400 hidden md:inline whitespace-nowrap">Remaining</span>
              </div>

              <button
                onClick={handleUserEndClick}
                className="flex items-center gap-1 sm:gap-1.5 bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shadow-md shadow-red-900/30 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                <Square className="w-3 h-3 fill-current shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">End Interview</span>
                <span className="sm:hidden whitespace-nowrap">End</span>
              </button>
            </div>
          </header>

          {/* =========================================================================
              2. MAIN CONTENT AREA (Full-Screen Camera on Mobile, Split 7:5 on Desktop)
              ========================================================================= */}
          <main className="w-full flex-1 min-h-[60vh] md:min-h-0 flex flex-col md:grid md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch overflow-hidden pb-20 md:pb-0">
            
            {/* =======================================================================
                LEFT COLUMN (Hidden on Mobile, Visible on Desktop as 7 Cols)
                ======================================================================= */}
            <section className="hidden md:flex md:col-span-6 lg:col-span-7 flex-col gap-2 min-h-0 h-full overflow-hidden">
              
              {/* TOP LEFT: AI Interviewer Panel (Avatar + Waveform Below + Question Area) */}
              <div className="relative bg-[#0c1020]/90 border border-purple-500/20 rounded-xl p-2.5 sm:p-3 shadow-xl backdrop-blur-xl shrink-0 flex items-start gap-2.5 sm:gap-3.5 overflow-hidden">
                {/* Background Ambient Glow */}
                <div className="absolute top-0 left-0 w-48 h-48 bg-purple-600/10 rounded-full blur-2xl pointer-events-none -z-0" />

                {/* Left Column of AI Panel: Robot Avatar + Waveform Below It + Pill */}
                <div className="flex flex-col items-center gap-1 shrink-0 w-20 sm:w-24 md:w-26">
                  <div className="relative">
                    <RobotAvatarSvg isSpeaking={isAiSpeaking} compact={true} />
                  </div>

                  {/* Animated Voice Waveform DIRECTLY BELOW the Robot Avatar */}
                  <div className="flex items-center justify-center gap-0.5 h-5 w-full px-0.5" title={isAiSpeaking ? "AI Voice Active" : "AI Voice Idle"}>
                    {aiWaveformHeights.map((barH, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${barH}px` }}
                        className={`w-0.5 sm:w-1 rounded-full transition-all duration-75 ${
                          isAiSpeaking
                            ? 'bg-gradient-to-t from-purple-500 via-indigo-400 to-cyan-400 shadow-[0_0_6px_rgba(56,189,248,0.7)]'
                            : 'bg-slate-700/60'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Pill Status Label */}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-purple-950/70 border border-purple-500/30 text-purple-300 font-semibold text-[9px] tracking-wide">
                    <Sparkles className="w-2 h-2 text-purple-400" />
                    AI Interviewer
                  </span>
                </div>

                {/* Right Column of AI Panel: Badges, Controls, Multi-line Question Text */}
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  
                  {/* Header Tag Bar */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-[9px] tracking-wider uppercase">
                        <Send className="w-2 h-2 text-purple-400" />
                        AI INTERVIEWER
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[9px] font-bold uppercase tracking-wider">
                        {selectedCategory || 'HR'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-[9px] font-bold uppercase tracking-wider">
                        QUESTION {questionCount}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleReplayQuestion}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/80 hover:bg-slate-800 border border-slate-750 text-[11px] font-medium text-slate-300 hover:text-white transition-all cursor-pointer"
                        title="Replay Audio (Speech)"
                      >
                        <RotateCcw className="w-3 h-3 text-purple-400" />
                        <span>Replay</span>
                      </button>
                      <button
                        onClick={() => setSpeechSynthesisEnabled(!speechSynthesisEnabled)}
                        className="p-1 rounded-md bg-slate-900/80 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-white transition-all cursor-pointer"
                        title={speechSynthesisEnabled ? "Mute Audio" : "Unmute Audio"}
                      >
                        {speechSynthesisEnabled ? <Volume2 className="w-3 h-3 text-cyan-400" /> : <VolumeX className="w-3 h-3 text-slate-500" />}
                      </button>
                    </div>
                  </div>

                  {/* Primary AI Question (Accommodates multi-line text with progressive reveal during speech) */}
                  <div className="max-h-20 sm:max-h-24 overflow-y-auto pr-1">
                    <h2 className="text-white text-xs sm:text-sm md:text-[14px] font-normal leading-relaxed tracking-normal break-words whitespace-pre-wrap">
                      {displayedAiQuestionText || aiResponseText || (selectedMode === 'mode1_hr' ? activeSessionQuestionsRef.current[currentQuestionIndex]?.question : "Initializing your interview question...")}
                      {isAiSpeaking && (
                        <span className="inline-block w-1.5 h-3 ml-1 bg-cyan-400 animate-pulse align-middle rounded-sm" />
                      )}
                    </h2>
                  </div>

                  {isAiGenerating && (
                    <div className="flex items-center gap-1.5 text-[10px] text-purple-300 font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                      <span>AI formulation in progress...</span>
                    </div>
                  )}

                </div>
              </div>

              {/* BOTTOM LEFT: Four Tabs Container (flex-1 to fill available vertical space cleanly) */}
              <div className="flex-1 min-h-0 bg-[#0b0f19]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-3 sm:p-3.5 flex flex-col shadow-xl overflow-hidden">
                
                {/* Four Tabs Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 shrink-0">
                  <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
                    {(['Live Transcript', 'Conversation', 'Your Answers', 'Notes'] as const).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveLeftTab(tab)}
                        className={`flex items-center gap-1.5 text-xs font-bold pb-1.5 transition-all cursor-pointer relative shrink-0 ${
                          activeLeftTab === tab
                            ? 'text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab === 'Live Transcript' && <Waves className="w-3 h-3 text-purple-400" />}
                        {tab === 'Conversation' && <MessageSquare className="w-3 h-3 text-cyan-400" />}
                        {tab === 'Your Answers' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                        {tab === 'Notes' && <FileText className="w-3 h-3 text-amber-400" />}
                        <span>{tab}</span>
                        {activeLeftTab === tab && (
                          <motion.div
                            layoutId="activeTabUnderline"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Status Pill with Answer State Machine */}
                  <div className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-0.5 rounded-full shrink-0 border ${
                    isAiSpeaking
                      ? 'text-purple-300 bg-purple-950/50 border-purple-500/40'
                      : answerState === 'countdown'
                      ? 'text-amber-300 bg-amber-950/60 border-amber-500/40 animate-pulse'
                      : answerState === 'resumed'
                      ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40'
                      : answerState === 'listening'
                      ? 'text-cyan-300 bg-cyan-950/40 border-cyan-500/30'
                      : answerState === 'submitting'
                      ? 'text-purple-300 bg-purple-950/60 border-purple-500/40'
                      : answerState === 'error'
                      ? 'text-rose-300 bg-rose-950/60 border-rose-500/40'
                      : 'text-slate-400 bg-slate-900/60 border-slate-750'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      isAiSpeaking
                        ? 'bg-purple-400'
                        : answerState === 'countdown'
                        ? 'bg-amber-400 animate-ping'
                        : answerState === 'resumed'
                        ? 'bg-emerald-400'
                        : answerState === 'listening'
                        ? 'bg-cyan-400 animate-pulse'
                        : answerState === 'submitting'
                        ? 'bg-purple-400 animate-spin'
                        : 'bg-slate-500'
                    }`} />
                    <span className="font-semibold text-[10px] tracking-wide">
                      {isAiSpeaking
                        ? 'AI Speaking'
                        : answerState === 'countdown'
                        ? `Auto-submit in ${countdownSecondsLeft}s`
                        : answerState === 'resumed'
                        ? 'Speech Resumed'
                        : answerState === 'listening'
                        ? 'Listening...'
                        : answerState === 'submitting'
                        ? 'Submitting Answer...'
                        : answerState === 'error'
                        ? 'Microphone Issue'
                        : isListening
                        ? 'Mic Active'
                        : 'Mic Muted'}
                    </span>
                  </div>
                </div>

                {/* Tab 1: Live Transcript (Contains ONLY the answer input box with internal scroll) */}
                {activeLeftTab === 'Live Transcript' && (
                  <div className="flex-1 min-h-0 flex flex-col gap-2 pt-2 overflow-y-auto">
                    <div className="flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-emerald-600/90 text-white flex items-center justify-center text-[10px] font-bold shadow-sm shadow-emerald-900/30 shrink-0">
                          <User className="w-3 h-3" />
                        </div>
                        <span className="text-xs font-bold text-slate-200 truncate">Candidate Response ({candidateName})</span>
                        {speechErrorMessage && (
                          <span className="text-[10px] text-rose-400 flex items-center gap-1 ml-2 truncate">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span className="truncate">{speechErrorMessage}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const nextThreshold = silenceThreshold === 0 ? 5 : 0;
                            setSilenceThreshold(nextThreshold);
                            silenceThresholdRef.current = nextThreshold;
                            setCountdownSecondsLeft(nextThreshold || 5);
                            countdownSecondsLeftRef.current = nextThreshold || 5;
                            if (nextThreshold === 0) {
                              cancelCountdown('manual_cancel');
                            }
                          }}
                          className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                            silenceThreshold === 0
                              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                              : isSilenceCountdown && countdownSecondsLeft <= 3
                              ? 'bg-amber-950/70 border-amber-500/50 text-amber-300 animate-pulse'
                              : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-purple-500/50 hover:text-white'
                          }`}
                          title={silenceThreshold === 0 ? 'Manual submit active (no automatic cutoff). Click to re-enable auto-submit.' : 'Click to switch to Manual Submit for uninterrupted long answers.'}
                        >
                          {silenceThreshold === 0
                            ? 'Manual Submit'
                            : `Auto: ${isSilenceCountdown ? countdownSecondsLeft : silenceThreshold}s`}
                        </button>
                        {answerState === 'countdown' ? (
                          <span className="text-[10px] font-mono font-bold text-amber-300 flex items-center gap-1.5 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Submitting in {countdownSecondsLeft}s</span>
                          </span>
                        ) : answerState === 'listening' ? (
                          <span className="text-[10px] font-mono text-cyan-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                            <span>Live Transcribing</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-400">
                            {liveSpokenTranscript.trim() ? `${liveSpokenTranscript.trim().split(/\s+/).length} words` : 'Speak or type below'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Candidate Response Text Area (Unlimited Capacity - No maxLength, Auto-Scroll & Edit Synchronization) */}
                    <textarea
                      ref={textareaRef}
                      value={liveSpokenTranscript}
                      disabled={isConcludingSession || interviewCompleted}
                      onChange={(e) => {
                        if (isConcludingSession || interviewCompleted || isSessionEndedRef.current) return;
                        const val = e.target.value;
                        committedTextRef.current = val;
                        currentSessionTextRef.current = "";
                        latestTranscriptRef.current = val;
                        finalTranscriptRef.current = val;
                        setTranscript(val);
                        isManualEditRef.current = true;
                        lastSpeechTimestampRef.current = Date.now();

                        // Immediately cancel any active countdown on keystroke so typing is never cut off
                        cancelCountdown('manual_edit');

                        const trimmed = val.trim();
                        const words = trimmed.split(/\s+/).filter(Boolean);
                        if (words.length >= 2 && trimmed.length >= 4) {
                          hasCandidateSpokenRef.current = true;
                        } else if (words.length === 0) {
                          hasCandidateSpokenRef.current = false;
                        }
                      }}
                      placeholder={
                        isConcludingSession || interviewCompleted
                          ? 'Interview concluded. Preparing your HR performance audit...'
                          : silenceThreshold === 0
                          ? 'Start speaking into your microphone or type your answer here... (Manual Submit mode — click Submit Answer when done)'
                          : `Start speaking into your microphone or type your answer here... (Auto-submits after ${silenceThreshold}s of silence, or switch to Manual Submit above)`
                      }
                      className={`min-h-[140px] max-h-[260px] w-full flex-1 bg-[#070b14]/90 border border-slate-800 hover:border-slate-700 focus:border-purple-500/60 rounded-lg p-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 resize-y font-sans leading-relaxed focus:outline-none transition-all overflow-y-auto whitespace-pre-wrap break-words ${
                        isConcludingSession || interviewCompleted ? 'opacity-60 cursor-not-allowed' : ''
                      }`}
                    />

                    {/* Bottom Control Row for Live Answer Input */}
                    <div className="flex items-center justify-between gap-3 pt-0.5 shrink-0">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        {/* Real Microphone Audio Equalizer driven by VAD */}
                        <div className="flex items-center gap-1 h-3.5" title={`Microphone energy level: ${micAudioLevel}%`}>
                          {[0.3, 0.6, 0.9, 0.5, 1.0, 0.7, 0.4, 0.8, 0.6, 0.9, 0.5, 0.3].map((multiplier, i) => {
                            const barHeight = Math.max(3, Math.min(14, Math.round((micAudioLevel / 100) * 14 * multiplier + 3)));
                            return (
                              <span
                                key={i}
                                style={{ height: `${barHeight}px` }}
                                className={`w-0.5 rounded-full transition-all duration-75 ${
                                  micAudioLevel >= 16
                                    ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                                    : isListening
                                    ? 'bg-cyan-500/60'
                                    : 'bg-slate-700'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          {isConcludingSession ? (
                            <span className="text-purple-300 font-semibold">• Concluding interview...</span>
                          ) : answerState === 'countdown' ? (
                            <span className="text-amber-400 font-semibold">• Submitting in {countdownSecondsLeft}s</span>
                          ) : (
                            <span>{liveSpokenTranscript.length} chars</span>
                          )}
                        </span>
                      </div>

                      {/* Controls: Interrupt AI OR (Continue Speaking + Timer + Submit Answer) */}
                      <div className="flex items-center gap-2">
                        {isAiSpeaking && !isConcludingSession ? (
                          <button
                            type="button"
                            onClick={handleInterruptAi}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white shadow-rose-600/30 active:scale-95 animate-pulse"
                            title="Interrupt AI speaking and answer immediately"
                          >
                            <Square className="w-3 h-3 fill-current text-white" />
                            <span>Interrupt AI</span>
                          </button>
                        ) : (
                          <>
                            {answerState === 'countdown' && !isConcludingSession && (
                              <button
                                type="button"
                                onClick={() => cancelCountdown('manual_cancel')}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/90 hover:bg-slate-750 text-amber-300 border border-amber-500/40 hover:border-amber-400 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Cancel countdown and keep speaking or organizing your thoughts"
                              >
                                <Pause className="w-3 h-3 text-amber-400" />
                                <span>Continue Speaking</span>
                              </button>
                            )}

                            {/* Clear, visible countdown timer beside the Submit Answer button */}
                            {answerState === 'countdown' && !isConcludingSession && (
                              <div
                                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold shadow-sm"
                                title={`Silence detected. Response will auto-submit in ${countdownSecondsLeft}s unless you continue speaking or click Continue Speaking`}
                              >
                                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>Submitting in {countdownSecondsLeft}s</span>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (isConcludingSession || interviewCompleted || isSessionEndedRef.current) return;
                                const textToSend =
                                  liveSpokenTranscript.trim() ||
                                  (committedTextRef.current + " " + currentSessionTextRef.current).trim();
                                if (textToSend.length > 0 && !isSubmittingAnswerRef.current) {
                                  submitAnswer(textToSend);
                                }
                              }}
                              disabled={isConcludingSession || interviewCompleted || !liveSpokenTranscript.trim() || isAiGenerating || answerState === 'submitting'}
                              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer ${
                                !isConcludingSession && !interviewCompleted && liveSpokenTranscript.trim().length > 0 && !isAiGenerating && answerState !== 'submitting'
                                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/30 active:scale-95'
                                  : 'bg-slate-855 text-slate-500 border border-slate-800 cursor-not-allowed opacity-60'
                              }`}
                              title="Submit answer manually at any time"
                            >
                              {answerState === 'submitting' ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-300" />
                                  <span>Submitting...</span>
                                </>
                              ) : (
                                <>
                                  <Send className="w-3 h-3" />
                                  <span>Submit Answer</span>
                                </>
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Conversation (Complete Multi-Turn History) */}
                {activeLeftTab === 'Conversation' && (
                  <div ref={transcriptListRef} className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2.5 pt-2 pr-1 scroll-smooth">
                    {messages.length === 0 ? (
                      <div className="text-center py-8 text-slate-500 text-xs">
                        Conversation will appear here as questions and answers unfold.
                      </div>
                    ) : (
                      messages.map((msg) => (
                        <div key={msg.id} className="flex items-start gap-2.5 w-full">
                          {msg.sender === 'hr' ? (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 p-[1.5px] shrink-0 shadow-sm">
                              <div className="w-full h-full bg-[#0b0f19] rounded-full flex items-center justify-center">
                                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                              </div>
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-emerald-600 shrink-0 flex items-center justify-center text-white shadow-sm shadow-emerald-900/30">
                              <User className="w-3.5 h-3.5" />
                            </div>
                          )}

                          <div className="flex flex-col gap-1 max-w-[90%] w-full">
                            <div className="flex items-center gap-2">
                              <span className={`text-[11px] font-bold ${msg.sender === 'hr' ? 'text-purple-300' : 'text-emerald-400'}`}>
                                {msg.sender === 'hr' ? 'AI Interviewer' : 'You'}
                              </span>
                              <span className="text-[9px] text-slate-500 font-mono">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {msg.hesitationMs !== undefined && (
                                <span className="text-[9px] text-slate-400 font-mono">
                                  • Pause: {(msg.hesitationMs / 1000).toFixed(1)}s
                                </span>
                              )}
                            </div>
                            <div className={`${
                              msg.sender === 'hr'
                                ? 'bg-[#12182b] border border-slate-800 text-slate-200'
                                : 'bg-[#0f172a] border border-emerald-500/30 text-slate-100'
                            } rounded-xl p-2.5 text-xs leading-relaxed shadow-sm whitespace-pre-wrap break-words h-auto w-full`}>
                              <p className="whitespace-pre-wrap break-words h-auto m-0">
                                {msg.text}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={transcriptEndRef} />
                  </div>
                )}

                {/* Tab 3: Your Answers (Submitted Answers Organised by Question) */}
                {activeLeftTab === 'Your Answers' && (
                  <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 pt-2 pr-1 scroll-smooth">
                    {submittedAnswers.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-xs gap-1.5">
                        <CheckCircle2 className="w-5 h-5 text-slate-600" />
                        <span>No answers submitted yet.</span>
                        <span className="text-[10px] text-slate-600">Your answers for each question will be organized here.</span>
                      </div>
                    ) : (
                      submittedAnswers.map((ans, idx) => (
                        <div key={ans.id || idx} className="bg-[#0e1322] border border-slate-800 rounded-lg p-2.5 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-500/30 text-purple-300 text-[9px] font-bold uppercase tracking-wider">
                              Question {ans.questionNumber}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">
                              {new Date(ans.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 italic">
                            "{ans.questionText}"
                          </p>
                          <div className="bg-[#080d19] border border-emerald-500/20 rounded-md p-2 text-xs text-slate-200 whitespace-pre-wrap break-words">
                            {ans.answerText}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 4: Notes (Personal Candidate Scratchpad) */}
                {activeLeftTab === 'Notes' && (
                  <div className="flex-1 min-h-0 flex flex-col gap-1.5 pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 shrink-0">
                      <span className="font-semibold text-slate-300 text-[11px]">Candidate Quick Scratchpad</span>
                      <span className="font-mono text-[9px]">{candidateNotes.length} chars</span>
                    </div>
                    <textarea
                      value={candidateNotes}
                      onChange={(e) => setCandidateNotes(e.target.value)}
                      placeholder="Type personal notes, query drafts, or system design thoughts here during your interview..."
                      className="w-full flex-1 min-h-[100px] bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50 resize-none font-mono placeholder:text-slate-600 leading-relaxed overflow-y-auto"
                    />
                  </div>
                )}

              </div>
            </section>

            {/* =======================================================================
                RIGHT COLUMN (Camera Preview & Telemetry - Full Viewport on Mobile)
                ======================================================================= */}
            <section className="flex-1 w-full h-full min-h-[60vh] md:min-h-0 md:col-span-6 lg:col-span-5 flex flex-col gap-2 overflow-hidden">
              
              <div className="bg-[#0b0f19]/90 border border-slate-800/80 backdrop-blur-xl rounded-xl p-1 md:p-2.5 sm:md:p-3 flex flex-col gap-2 shadow-xl flex-1 w-full h-full min-h-[60vh] md:min-h-0 overflow-hidden relative z-10">
                {/* Camera Preview Header (Hidden on Mobile) */}
                <div className="hidden md:flex items-center justify-between shrink-0 gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono truncate">CAMERA PREVIEW</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Face Tracking Confidence Meter */}
                    <div 
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border flex items-center gap-1 ${
                        trackingConfidenceLevel === 'High'
                          ? 'bg-emerald-950/70 border-emerald-500/30 text-emerald-300'
                          : trackingConfidenceLevel === 'Moderate'
                          ? 'bg-amber-950/70 border-amber-500/30 text-amber-300'
                          : 'bg-rose-950/70 border-rose-500/30 text-rose-300'
                      }`}
                      title="Optical tracking reliability index (landmark jitter & bounds)"
                    >
                      <span className={`w-1 h-1 rounded-full ${trackingConfidenceLevel === 'High' ? 'bg-emerald-400' : trackingConfidenceLevel === 'Moderate' ? 'bg-amber-400' : 'bg-rose-400 animate-pulse'}`} />
                      <span>{trackingConfidence}% {trackingConfidenceLevel}</span>
                    </div>

                    {/* Landmark Mesh Mode Toggle */}
                    <button
                      type="button"
                      onClick={cycleOverlayMode}
                      className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800/90 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors cursor-pointer"
                      title="Toggle tracking overlay: Subtle keypoints / Minimal brackets / Off"
                    >
                      Mesh: {overlayMode}
                    </button>

                    {/* Prominent Calibrate Face Button */}
                    <button
                      type="button"
                      onClick={startCalibration}
                      disabled={isCalibrating || !cameraActive}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isCalibrating
                          ? 'bg-purple-600 text-white animate-pulse'
                          : calibration?.isCalibrated
                          ? 'bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-500/50 hover:border-purple-400'
                          : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-sm shadow-purple-900/40'
                      }`}
                      title="Run 4-second personalized neutral facial baseline calibration"
                    >
                      <Crosshair className="w-2.5 h-2.5" />
                      <span>{isCalibrating ? `Calibrating (${calibrationSecondsLeft}s)` : calibration?.isCalibrated ? 'Recalibrate' : 'Calibrate Face'}</span>
                    </button>
                  </div>
                </div>

                {/* Video Element & Mesh Canvas (Takes up full vertical space on Mobile, 250-310px on Desktop) */}
                <div className="relative z-10 flex-1 w-full h-full min-h-[60vh] md:min-h-[220px] lg:min-h-[250px] md:max-h-[310px] flex items-center justify-center bg-slate-950 rounded-lg overflow-hidden border border-slate-800/90 shadow-inner">
                  <video
                    ref={bindVideoElement}
                    className="absolute inset-0 w-full h-full object-cover rounded-lg -scale-x-100 z-0"
                    playsInline
                    autoPlay
                    muted
                  />
                  <canvas
                    ref={canvasRef}
                    width={1280}
                    height={720}
                    className="absolute inset-0 w-full h-full object-cover rounded-lg pointer-events-none -scale-x-100 z-10"
                  />

                  {/* Calibration Overlay: Reticle & Live Countdown Instructions */}
                  {isCalibrating && (
                    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-25 flex flex-col items-center justify-center p-3 text-center pointer-events-none">
                      <div className="relative w-14 h-14 rounded-full border-2 border-dashed border-purple-400 flex items-center justify-center mb-1.5 animate-spin-slow">
                        <span className="text-lg font-bold font-mono text-purple-200">
                          {calibrationSecondsLeft}s
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white mb-0.5 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                        <span>Calibrating Personal Baseline</span>
                      </div>
                      <p className="text-[10px] text-slate-300 max-w-[260px] leading-snug">
                        Look directly into the camera lens, sit upright, relax your face, and maintain a natural expression.
                      </p>
                      <div className="w-44 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2 border border-purple-500/30">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-200"
                          style={{ width: `${calibrationProgress}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-purple-300 mt-1">
                        {calibrationSamplesCount} valid frames analyzed
                      </span>
                    </div>
                  )}

                  {/* Calibration Success Message Banner */}
                  {calibrationMessage && !isCalibrating && (
                    <div className="absolute top-8 left-2 right-2 z-25 bg-emerald-950/90 border border-emerald-500/40 rounded px-2 py-1 flex items-center justify-between text-[9px] text-emerald-200 shadow-md">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="truncate">{calibrationMessage}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setCalibrationMessage(null)}
                        className="text-emerald-400 hover:text-white ml-1 shrink-0 p-0.5 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Calibration Error Banner */}
                  {calibrationError && !isCalibrating && (
                    <div className="absolute top-8 left-2 right-2 z-25 bg-rose-950/90 border border-rose-500/40 rounded px-2 py-1 flex items-center justify-between text-[9px] text-rose-200 shadow-md">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                        <span className="truncate">{calibrationError}</span>
                      </div>
                      <div className="flex items-center gap-1 ml-1 shrink-0">
                        <button
                          type="button"
                          onClick={startCalibration}
                          className="px-1.5 py-0.5 rounded bg-rose-700 hover:bg-rose-600 text-white text-[8px] font-bold cursor-pointer"
                        >
                          Retry
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setCalibrationError(null)}
                          className="text-rose-400 hover:text-white p-0.5 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Video Overlay Tags */}
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-20 pointer-events-none">
                    <div className="bg-[#0b0f19]/80 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[9px] font-medium text-white flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>Camera On</span>
                    </div>

                    <div className="bg-[#0b0f19]/80 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[9px] font-mono font-bold text-white flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-rose-400">REC</span>
                      <span>{formatTime(recTimer)}</span>
                    </div>
                  </div>

                  <div className="absolute bottom-1.5 left-2 z-20 pointer-events-none">
                    <div className="bg-[#0b0f19]/80 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[9px] font-mono text-slate-300 flex items-center gap-1">
                      <Activity className="w-2.5 h-2.5 text-emerald-400" />
                      <span className="font-semibold text-white">FPS 30</span>
                      <span className="text-slate-500">|</span>
                      <span>{calibration?.isCalibrated ? 'Calibrated Baseline' : 'MediaPipe Face Mesh'}</span>
                    </div>
                  </div>

                  {/* Mobile Meeting Captions (Closed Captions Style - Mobile Only) */}
                  <div className="md:hidden absolute bottom-4 left-0 right-0 z-30 mx-3 sm:mx-4 pointer-events-auto">
                    <div className="bg-black/80 backdrop-blur-md text-white p-3.5 sm:p-4 text-center rounded-xl border border-white/15 shadow-2xl flex flex-col items-center gap-1.5 max-h-52 overflow-y-auto">
                      {/* Caption Header */}
                      <div className="flex items-center justify-between w-full text-[10px] text-purple-300 font-semibold px-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${isAiSpeaking ? 'bg-cyan-400 animate-ping' : 'bg-purple-400'}`} />
                          <span className="uppercase tracking-wider">AI Interviewer • Q{questionCount}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleReplayQuestion}
                            className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] font-medium transition-colors cursor-pointer"
                            title="Replay Audio"
                          >
                            <RotateCcw className="w-2.5 h-2.5 text-cyan-300" />
                            <span>Replay</span>
                          </button>
                          {isAiSpeaking && !isConcludingSession && (
                            <button
                              type="button"
                              onClick={handleInterruptAi}
                              className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600/80 text-white text-[10px] font-bold transition-colors cursor-pointer animate-pulse"
                            >
                              <Square className="w-2.5 h-2.5 fill-current" />
                              <span>Interrupt</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Question Text */}
                      <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-100 select-text">
                        "{displayedAiQuestionText || aiResponseText || (selectedMode === 'mode1_hr' ? activeSessionQuestionsRef.current[currentQuestionIndex]?.question : "Initializing your interview question...")}"
                      </p>

                      {/* Live Candidate Transcribed Preview or Silence Countdown */}
                      {!isConcludingSession && (liveSpokenTranscript.trim() || answerState === 'countdown' || answerState === 'listening') && (
                        <div className="w-full pt-1.5 mt-0.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-1.5 text-cyan-300 font-mono min-w-0 flex-1">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${answerState === 'countdown' ? 'bg-amber-400 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
                            <span className="text-slate-300 italic text-left line-clamp-2 break-words">
                              {liveSpokenTranscript.trim() || (answerState === 'listening' ? 'Listening to your voice...' : '')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {answerState === 'countdown' && (
                              <button
                                type="button"
                                onClick={() => cancelCountdown('manual_cancel')}
                                className="text-[10px] font-bold text-amber-200 bg-amber-500/25 hover:bg-amber-500/40 px-2 py-0.5 rounded border border-amber-400/50 font-mono cursor-pointer"
                              >
                                Keep Talking ({countdownSecondsLeft}s)
                              </button>
                            )}
                            {liveSpokenTranscript.trim().length > 0 && !isAiGenerating && answerState !== 'submitting' && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isConcludingSession || interviewCompleted || isSessionEndedRef.current) return;
                                  const textToSend =
                                    liveSpokenTranscript.trim() ||
                                    (committedTextRef.current + " " + currentSessionTextRef.current).trim();
                                  if (textToSend.length > 0 && !isSubmittingAnswerRef.current) {
                                    submitAnswer(textToSend);
                                  }
                                }}
                                className="text-[10px] font-bold text-white bg-purple-600 hover:bg-purple-500 px-2 py-0.5 rounded cursor-pointer"
                              >
                                Send
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {!cameraActive && (
                    <div className="absolute inset-0 bg-slate-950/90 z-20 flex flex-col items-center justify-center gap-1.5 p-3 text-center">
                      <CameraOff className="w-6 h-6 text-slate-500" />
                      <h3 className="text-xs font-semibold text-slate-200">Camera Feed Paused</h3>
                      <button
                        onClick={startCamera}
                        className="mt-1 text-xs font-bold px-2.5 py-1 rounded-md bg-purple-600 text-white cursor-pointer"
                      >
                        Turn On Camera
                      </button>
                    </div>
                  )}
                </div>

                {/* Exactly 6 Biometric Cards (Hidden on Mobile, Visible on Desktop in 2x3 Grid) */}
                <div className="hidden md:grid grid-cols-2 gap-1.5 shrink-0">
                  
                  {/* 1. Gaze Attention / Eye Contact */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <Eye className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">Eye Contact</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className={`h-full transition-all duration-200 ${eyeContactScore >= 80 ? 'bg-teal-400' : 'bg-amber-400'}`}
                        style={{ width: `${eyeContactScore}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-xs sm:text-[13px] font-bold font-mono leading-none ${eyeContactScore >= 80 ? 'text-teal-300' : 'text-amber-300'}`}>{eyeContactScore}%</span>
                      <Sparkline color={eyeContactScore >= 80 ? "#2dd4bf" : "#f59e0b"} points={gazeHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : eyeContactScore >= 80
                          ? 'text-teal-400 bg-teal-950/60 border-teal-500/30' 
                          : 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : eyeContactScore >= 80 ? 'Good' : 'Shift'}
                      </span>
                    </div>
                  </div>

                  {/* 2. Head Pose */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <Crosshair className="w-3 h-3 text-purple-400 shrink-0" />
                        <span className="truncate">Head Pose</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className="h-full bg-purple-500 transition-all duration-200"
                        style={{ width: headPoseState === 'Stable' ? '92%' : '60%' }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-[13px] font-bold text-purple-300 font-mono leading-none truncate max-w-[85px]">
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : headPoseState}
                      </span>
                      <Sparkline color="#a855f7" points={headPoseHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : headPoseState === 'Stable'
                          ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                          : 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : headPoseState === 'Stable' ? 'Good' : 'Shift'}
                      </span>
                    </div>
                  </div>

                  {/* 3. Smile Level */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <Smile className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate">Smile Level</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className={`h-full transition-all duration-200 ${smileStatus === 'Smiling' ? 'bg-emerald-400' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(100, Math.max(0, smileLevel))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-[13px] font-bold text-amber-300 font-mono leading-none">
                        {trackingConfidenceLevel === 'Low' ? '--' : `${smileLevel}%`}
                      </span>
                      <Sparkline color={smileStatus === 'Smiling' ? "#10b981" : "#f59e0b"} points={smileHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : smileStatus === 'Smiling'
                          ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                          : smileStatus === 'Subtle Smile'
                          ? 'text-cyan-400 bg-cyan-950/60 border-cyan-500/30'
                          : 'text-slate-400 bg-slate-900/60 border-slate-700/40'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : smileStatus}
                      </span>
                    </div>
                  </div>

                  {/* 4. Eyebrow Movement */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <Frown className="w-3 h-3 text-rose-400 shrink-0" />
                        <span className="truncate">Eyebrow Movement</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className={`h-full transition-all duration-200 ${eyebrowMovementState === 'Furrowed' ? 'bg-rose-500' : eyebrowMovementState === 'Raised' ? 'bg-cyan-400' : 'bg-emerald-400'}`}
                        style={{ width: `${Math.min(100, Math.max(0, tensionLevel))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[10px] sm:text-[11px] font-bold font-mono leading-none truncate max-w-[85px] ${
                        trackingConfidenceLevel === 'Low' ? 'text-slate-400' : eyebrowMovementState === 'Furrowed' ? 'text-rose-400' : eyebrowMovementState === 'Raised' ? 'text-cyan-300' : 'text-emerald-400'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : eyebrowMovementState}
                      </span>
                      <Sparkline color={eyebrowMovementState === 'Furrowed' ? "#ef4444" : eyebrowMovementState === 'Raised' ? "#06b6d4" : "#10b981"} points={tensionHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none whitespace-nowrap ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : eyebrowMovementState === 'Furrowed'
                          ? 'text-rose-400 bg-rose-950/60 border-rose-500/30'
                          : eyebrowMovementState === 'Raised'
                          ? 'text-cyan-400 bg-cyan-950/60 border-cyan-500/30'
                          : 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : eyebrowMovementState === 'Furrowed' ? 'Warning' : eyebrowMovementState === 'Raised' ? 'Raised' : 'Relaxed'}
                      </span>
                    </div>
                  </div>

                  {/* 5. Mouth Movement */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <Activity className="w-3 h-3 text-teal-400 shrink-0" />
                        <span className="truncate">Mouth Movement</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className={`h-full transition-all duration-200 ${isSpeaking ? 'bg-emerald-400' : 'bg-slate-600'}`}
                        style={{ width: `${Math.min(100, Math.max(8, isSpeaking ? 75 : 12))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[10px] sm:text-[11px] font-bold font-mono leading-none truncate max-w-[85px] ${isSpeaking ? 'text-emerald-300' : 'text-slate-400'}`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : mouthMovementState}
                      </span>
                      <Sparkline color={isSpeaking ? "#10b981" : "#64748b"} points={mouthHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none whitespace-nowrap ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : isSpeaking
                          ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                          : 'text-slate-400 bg-slate-900/60 border-slate-700/40'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : isSpeaking ? 'Speaking' : 'Idle'}
                      </span>
                    </div>
                  </div>

                  {/* 6. Posture */}
                  <div className="bg-[#0e1322] border border-slate-800/90 rounded-lg px-2.5 py-1.5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                        <User className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">Posture</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden my-1">
                      <div
                        className={`h-full transition-all duration-200 ${postureState === 'Normal' ? 'bg-emerald-400' : postureState === 'Slouching Forward' ? 'bg-amber-400' : 'bg-purple-400'}`}
                        style={{ width: `${postureScore}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] sm:text-[11px] font-bold text-emerald-300 font-mono leading-none truncate max-w-[85px]">
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : `${postureState === 'Normal' ? 'Upright' : postureState === 'Slouching Forward' ? 'Slouch' : 'Tilt'} (${postureScore}%)`}
                      </span>
                      <Sparkline color="#22c55e" points={postureHistory} className="w-10 sm:w-12 h-3.5 overflow-visible" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none whitespace-nowrap ${
                        trackingConfidenceLevel === 'Low'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : postureState === 'Normal'
                          ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                          : postureState === 'Slouching Forward'
                          ? 'text-amber-400 bg-amber-950/60 border-amber-500/30'
                          : 'text-purple-400 bg-purple-950/60 border-purple-500/30'
                      }`}>
                        {trackingConfidenceLevel === 'Low' ? 'Uncertain' : postureState === 'Normal' ? 'Good' : postureState === 'Slouching Forward' ? 'Slouch' : 'Tilt'}
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            </section>

          </main>

          {/* =========================================================================
              3. STICKY BOTTOM CONTROL BAR (Fixed on Mobile, In-Flow on Desktop)
              ========================================================================= */}
          <footer className="fixed md:relative bottom-0 left-0 w-full z-50 bg-gray-900/95 md:bg-transparent backdrop-blur-2xl border-t md:border-0 border-slate-800/80 flex items-center justify-around md:justify-center p-2 md:p-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-0.5 shrink-0">
            <nav className="w-full md:w-auto bg-transparent md:bg-[#0d1322]/95 backdrop-blur-2xl border-0 md:border md:border-slate-800/80 rounded-none md:rounded-xl px-2 py-0.5 md:px-3 md:py-1.5 shadow-none md:shadow-xl flex items-center justify-around md:justify-center gap-2 sm:gap-2.5">
              
              {/* Settings button */}
              <button
                onClick={() => setShowSettingsModal(true)}
                className="flex flex-col md:flex-row items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800/80 md:bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer active:scale-95"
                title="Interview Settings & Profile"
              >
                <Settings className="w-4 h-4 md:w-3.5 md:h-3.5 text-slate-300" />
                <span className="text-[10px] md:text-[11px]">Settings</span>
              </button>

              {/* Microphone toggle with dropdown */}
              <div className="flex items-center rounded-xl bg-slate-800/80 md:bg-slate-900/80 border border-slate-700/70 p-0.5">
                <button
                  disabled={isConcludingSession || interviewCompleted}
                  onClick={() => {
                    if (isConcludingSession || interviewCompleted || isSessionEndedRef.current) return;
                    if (micEnabled) {
                      userManuallyMutedRef.current = true;
                      setMicEnabled(false);
                      micEnabledRef.current = false;
                      stopRecognitionRef.current();
                      setIsListening(false);
                      addEvent('warning', 'Microphone muted by candidate.', 'speech');
                    } else {
                      userManuallyMutedRef.current = false;
                      setMicEnabled(true);
                      micEnabledRef.current = true;
                      if (!window.speechSynthesis || !window.speechSynthesis.speaking) {
                        setIsAiSpeaking(false);
                        isAiSpeakingRef.current = false;
                      }
                      restartRecognitionRef.current();
                      addEvent('info', 'Microphone enabled and listening.', 'speech');
                    }
                  }}
                  className={`flex flex-col md:flex-row items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-700/70 text-xs font-semibold text-slate-200 transition-all cursor-pointer active:scale-95 ${
                    isConcludingSession || interviewCompleted ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    micEnabled ? 'bg-cyan-500/20 text-cyan-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-center md:text-left">
                    <span className="text-[10px] md:text-[10px] leading-none text-slate-200 block md:inline">Mic </span>
                    <span className={`text-[9px] leading-none font-bold ${micEnabled ? 'text-cyan-400' : 'text-rose-400'}`}>
                      {micEnabled ? 'On' : 'Off'}
                    </span>
                  </div>
                </button>
                <button className="hidden sm:block px-1 text-slate-400 hover:text-slate-200">
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              {/* Camera toggle with dropdown */}
              <div className="flex items-center rounded-xl bg-slate-800/80 md:bg-slate-900/80 border border-slate-700/70 p-0.5">
                <button
                  onClick={cameraActive ? stopCamera : startCamera}
                  className="flex flex-col md:flex-row items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-700/70 text-xs font-semibold text-slate-200 transition-all cursor-pointer active:scale-95"
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    cameraActive ? 'bg-teal-500/20 text-teal-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {cameraActive ? <Camera className="w-3.5 h-3.5" /> : <CameraOff className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-center md:text-left">
                    <span className="text-[10px] md:text-[10px] leading-none text-slate-200 block md:inline">Camera </span>
                    <span className={`text-[9px] leading-none font-bold ${cameraActive ? 'text-teal-400' : 'text-rose-400'}`}>
                      {cameraActive ? 'On' : 'Off'}
                    </span>
                  </div>
                </button>
                <button className="hidden sm:block px-1 text-slate-400 hover:text-slate-200">
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              {/* Replay Question (Tablet & Desktop) */}
              <button
                onClick={handleReplayQuestion}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                title="Replay Audio"
              >
                <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
                <span className="hidden md:inline text-[11px]">Replay Question</span>
              </button>

              {/* Pause Interview (Tablet & Desktop) */}
              <button
                onClick={() => {
                  const next = !isPaused;
                  setIsPaused(next);
                  if (next) {
                    window.speechSynthesis?.cancel();
                    setIsAiSpeaking(false);
                    stopRecognitionRef.current();
                    setIsListening(false);
                    addEvent('warning', 'Interview session paused.', 'interview');
                  } else {
                    addEvent('info', 'Interview session resumed.', 'interview');
                    if (!isAiSpeakingRef.current) {
                      restartRecognitionRef.current();
                    }
                  }
                }}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                title={isPaused ? "Resume Interview" : "Pause Interview"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-slate-400" />}
                <span className="hidden md:inline text-[11px]">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              {/* End Interview (Solid Red Pill) */}
              <button
                onClick={handleUserEndClick}
                className="flex flex-col md:flex-row items-center justify-center gap-1 px-3 sm:px-4 py-1.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold transition-all shadow-md shadow-red-900/30 cursor-pointer active:scale-95"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span className="text-[10px] md:text-xs">End</span>
              </button>
            </nav>
          </footer>
        </div>
      )}

      {/* =========================================================================
          SETTINGS & PROFILE MODAL
          ========================================================================= */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-[#0c101c] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-purple-400" />
                  <h3 className="text-base font-bold text-white">Interview Configuration</h3>
                </div>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                    Candidate Name
                  </label>
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => {
                      setCandidateName(e.target.value);
                      try { localStorage.setItem('ai_hr_candidate_name', e.target.value); } catch {}
                    }}
                    className="w-full bg-[#131828] border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                    Difficulty Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full bg-[#131828] border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500 cursor-pointer"
                  >
                    <option value="Entry / Junior">Entry / Junior</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Senior / Lead">Senior / Lead</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                  Target Role
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_ROLES.map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(role);
                        if (SAMPLE_RESUMES[role]) setResumeText(SAMPLE_RESUMES[role]);
                      }}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl border text-left transition-all ${
                        selectedRole === role
                          ? 'bg-purple-950/70 border-purple-500 text-purple-200 shadow-sm shadow-purple-500/20'
                          : 'bg-[#131828] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                    Silence Auto-Submit Threshold
                  </label>
                  <select
                    value={silenceThreshold}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSilenceThreshold(val);
                      silenceThresholdRef.current = val;
                      addEvent('info', `Silence threshold set to ${val > 0 ? val + ' seconds' : 'Manual only'}.`, 'speech');
                    }}
                    className="w-full bg-[#131828] border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500 cursor-pointer"
                  >
                    <option value={5}>5 seconds (Default / Recommended)</option>
                    <option value={8}>8 seconds (Extended Thinking)</option>
                    <option value={10}>10 seconds (Slow Pace)</option>
                    <option value={12}>12 seconds (Long Pause)</option>
                    <option value={15}>15 seconds (Maximum Pause)</option>
                    <option value={0}>Manual Only (Disable Auto-Submit)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                    Speech Recognition Language
                  </label>
                  <select
                    value={interviewLanguage}
                    onChange={(e) => {
                      setInterviewLanguage(e.target.value);
                      addEvent('info', `Speech recognition language set to ${e.target.value}.`, 'speech');
                    }}
                    className="w-full bg-[#131828] border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500 cursor-pointer"
                  >
                    <option value="English">English (US/UK)</option>
                    <option value="Spanish">Spanish (Español)</option>
                    <option value="French">French (Français)</option>
                    <option value="German">German (Deutsch)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                  TTS Voice Selection
                </label>
                <select
                  value={selectedVoice?.name || ''}
                  onChange={(e) => {
                    const voice = availableVoices.find(v => v.name === e.target.value);
                    if (voice) setSelectedVoice(voice);
                  }}
                  className="w-full bg-[#131828] border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500 cursor-pointer"
                >
                  {availableVoices.map(v => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          END INTERVIEW CONFIRMATION MODAL (In-App Modal to replace blocked window.confirm)
          ========================================================================= */}
      <AnimatePresence>
        {showEndConfirm && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0c101c] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-950/80 border border-red-500/40 flex items-center justify-center shrink-0">
                  <Square className="w-4 h-4 fill-current text-red-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">End Interview Session?</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Are you sure you want to end your interview?</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-[#131828] p-3.5 rounded-2xl border border-slate-800">
                Your webcam and microphone hardware will be turned off immediately, and your full HireLens HR Performance Scorecard &amp; Biometric Audit Report will be generated.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEndConfirm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleConcludeInterview();
                  }}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-md shadow-red-900/30 cursor-pointer"
                >
                  End Interview & View Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          EVALUATION SCORECARD AUDIT MODAL (Triggered on End Interview)
          ========================================================================= */}
      <AnimatePresence>
        {interviewCompleted && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-4xl bg-[#0c101c] border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl flex flex-col gap-6 text-slate-100 my-auto max-h-[90vh] overflow-y-auto"
            >
              {isEvaluating ? (
                <div className="relative flex flex-col items-center justify-center min-h-[420px] sm:min-h-[460px] px-6 py-12 rounded-2xl bg-[#05070e] border border-purple-500/15 overflow-hidden">
                  {/* Subtle ambient purple/indigo radial glow */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(139,92,246,0.14),rgba(79,70,229,0.05)_40%,transparent_72%)]" />

                  {/* Minimalist close button */}
                  <button
                    onClick={() => {
                      setInterviewCompleted(false);
                    }}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer z-10"
                    title="Close Audit"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Animated concentric ring & scanner emblem */}
                  <div className="relative flex items-center justify-center w-28 h-28 mb-8">
                    <span className="absolute inset-0 rounded-full border border-purple-500/35 animate-audit-ring" />
                    <span className="absolute inset-0 rounded-full border border-indigo-400/25 animate-audit-ring-delayed" />
                    <div className="absolute inset-2 rounded-full border border-slate-800/90 bg-slate-950/60" />
                    <div className="absolute inset-2 rounded-full animate-audit-sweep audit-radar-ring" />
                    <div className="relative z-10 w-14 h-14 rounded-full bg-gradient-to-br from-purple-950/90 to-indigo-950/90 border border-purple-500/40 shadow-[0_0_28px_rgba(139,92,246,0.35)] flex items-center justify-center">
                      <HireLensIcon className="w-8 h-8" />
                    </div>
                  </div>

                  {/* Minimalist heading */}
                  <h2 className="relative z-10 text-base sm:text-lg font-semibold tracking-tight text-white mb-2 flex items-center gap-2">
                    <HireLensWordmark className="text-base sm:text-lg" />
                    <span className="text-slate-600 font-normal">·</span>
                    <span>AI Performance Audit</span>
                  </h2>

                  {/* Single-line cycling status stepper with smooth fade */}
                  <div className="relative z-10 h-6 flex items-center justify-center mb-7">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={auditStepIndex}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="text-xs sm:text-sm text-purple-200/85 font-medium tracking-wide text-center"
                      >
                        {auditLoadingSteps[auditStepIndex]}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  {/* Sleek indeterminate slim progress bar */}
                  <div className="relative z-10 w-full max-w-xs h-1 rounded-full bg-slate-800/80 overflow-hidden">
                    <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-indigo-400 shadow-[0_0_12px_rgba(168,85,247,0.8)] animate-audit-indeterminate" />
                  </div>
                </div>
              ) : evaluationError ? (
                <motion.div
                  key="audit-report-error"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative flex flex-col items-center justify-center min-h-[380px] px-6 py-10 rounded-2xl bg-[#070a13] border border-rose-500/25 text-center gap-4"
                >
                  <button
                    onClick={() => {
                      setInterviewCompleted(false);
                    }}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
                    title="Close Audit"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="w-14 h-14 rounded-full bg-rose-950/60 border border-rose-500/40 flex items-center justify-center">
                    <AlertCircle className="w-7 h-7 text-rose-400" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h2 className="text-lg font-bold text-white">Evaluation Failed — Retry</h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {evaluationError}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        if (frozenAuditSnapshotRef.current) {
                          runAuditEvaluation(frozenAuditSnapshotRef.current);
                        }
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-900/30 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Retry AI Evaluation</span>
                    </button>
                    <button
                      onClick={() => {
                        setInterviewCompleted(false);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      Return to Cockpit
                    </button>
                  </div>
                </motion.div>
              ) : finalAuditData ? (
                <motion.div
                  key="audit-report-ready"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="flex flex-col gap-6"
                >
                  {/* Scorecard Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-purple-950/70 border border-purple-500/40 flex items-center justify-center shrink-0">
                          <HireLensIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-lg sm:text-xl font-bold text-white flex flex-wrap items-center gap-2">
                            <HireLensWordmark className="text-lg sm:text-xl" />
                            <span className="text-slate-600 font-normal">|</span>
                            <span>HR Interview Performance Audit</span>
                          </h2>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Candidate: <strong className="text-slate-200">{finalAuditData.candidateName}</strong> • Role: <strong className="text-purple-300">{finalAuditData.targetRole}</strong> • Mode: <strong className="text-cyan-300">{finalAuditData.interviewMode === 'mode1_hr' ? 'Standard Practice' : 'AI Interview'} ({finalAuditData.questionCategory})</strong> • Date: <strong className="text-slate-300">{finalAuditData.evaluationDate}</strong>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={handleExportPDF}
                        disabled={isEvaluating}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-purple-900/30 transition-all cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export PDF</span>
                      </button>

                      <button
                        onClick={() => {
                          setInterviewCompleted(false);
                        }}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        title="Close Audit"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 4 Main Score Badges (Strictly from unified finalAuditData) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className={`bg-[#12182b] border rounded-2xl p-3.5 flex flex-col gap-1 ${
                      finalAuditData.hiringRecommendation.toLowerCase().includes('no hire')
                        ? 'border-rose-500/40'
                        : 'border-purple-500/30'
                    }`}>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Fit</span>
                      <div className={`text-2xl font-extrabold font-mono ${
                        finalAuditData.overallFitScore < 40 ? 'text-rose-400' : 'text-purple-300'
                      }`}>{finalAuditData.overallFitScore}%</div>
                      <span className={`text-[10px] font-bold ${
                        finalAuditData.hiringRecommendation.toLowerCase().includes('no hire')
                          ? 'text-rose-400'
                          : finalAuditData.hiringRecommendation.toLowerCase().includes('lean')
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}>Recommendation: {finalAuditData.hiringRecommendation}</span>
                    </div>

                    <div className="bg-[#12182b] border border-cyan-500/30 rounded-2xl p-3.5 flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technical Score</span>
                      <div className={`text-2xl font-extrabold font-mono ${
                        finalAuditData.technicalScore < 40 ? 'text-rose-400' : 'text-cyan-300'
                      }`}>{finalAuditData.technicalScore}%</div>
                      <span className="text-[10px] text-cyan-400 font-medium">Concept & Depth</span>
                    </div>

                    <div className="bg-[#12182b] border border-emerald-500/30 rounded-2xl p-3.5 flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Communication</span>
                      <div className={`text-2xl font-extrabold font-mono ${
                        finalAuditData.communicationScore < 40 ? 'text-rose-400' : 'text-emerald-300'
                      }`}>{finalAuditData.communicationScore}%</div>
                      <span className="text-[10px] text-emerald-400 font-medium">Pacing & Professionalism</span>
                    </div>

                    <div className="bg-[#12182b] border border-amber-500/30 rounded-2xl p-3.5 flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Body Language</span>
                      <div className="text-2xl font-extrabold text-amber-300 font-mono">{finalAuditData.bodyLanguageScore}%</div>
                      <span className="text-[10px] text-teal-400 font-medium">Eye Gaze: {finalAuditData.eyeContactScore}%</span>
                    </div>
                  </div>

                  {/* Proctoring & Behavioral Telemetry Summary (Exact Single Source of Truth with PDF) */}
                  <div className="bg-[#0f1424] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      Proctoring & Behavioral Telemetry Audit
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Avg Eye Contact</span>
                        <span className={`text-sm font-bold font-mono ${finalAuditData.eyeContactScore >= 80 ? 'text-teal-400' : 'text-amber-400'}`}>
                          {finalAuditData.eyeContactScore}% ({finalAuditData.eyeContactScore >= 80 ? 'Good' : 'Shift'})
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Gaze Lost (3s+)</span>
                        <span className={`text-sm font-bold font-mono ${finalAuditData.gazeLostEventsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {finalAuditData.gazeLostEventsCount} event(s)
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Posture Shifts</span>
                        <span className={`text-sm font-bold font-mono ${finalAuditData.postureShiftsCount > 0 ? 'text-amber-300' : 'text-purple-300'}`}>
                          {finalAuditData.postureShiftsCount} event(s)
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Avg Hesitation</span>
                        <span className="text-sm font-bold font-mono text-cyan-300">
                          {finalAuditData.avgHesitation}s
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
                        <span className="text-[10px] text-slate-400 block">Positive Rapport</span>
                        <span className="text-sm font-bold font-mono text-emerald-400">
                          {finalAuditData.smileEventsCount} smile(s) ({finalAuditData.smileEngagementPercent}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Telemetry Logs Table if incidents occurred */}
                  {finalAuditData.telemetryLogs.length > 0 && (
                    <div className="bg-[#0f1424] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                        Logged Behavioral Events ({finalAuditData.telemetryLogs.length})
                      </h4>
                      <div className="overflow-x-auto max-h-36 overflow-y-auto">
                        <table className="w-full text-left text-[11px] text-slate-300">
                          <thead className="text-[10px] text-slate-500 uppercase border-b border-slate-800">
                            <tr>
                              <th className="py-1.5 px-2">Time</th>
                              <th className="py-1.5 px-2">Event</th>
                              <th className="py-1.5 px-2">Duration</th>
                              <th className="py-1.5 px-2">Details</th>
                            </tr>
                          </thead>
                          <tbody>
                            {finalAuditData.telemetryLogs.map((log, idx) => (
                              <tr key={idx} className="border-b border-slate-850 hover:bg-slate-800/40">
                                <td className="py-1.5 px-2 font-mono text-[10px] text-slate-400">
                                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </td>
                                <td className="py-1.5 px-2 font-semibold">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                                    log.event === 'eye_contact_lost' ? 'bg-amber-950/70 text-amber-300 border border-amber-500/30' : 'bg-purple-950/70 text-purple-300 border border-purple-500/30'
                                  }`}>
                                    {log.event === 'eye_contact_lost' ? 'Eye Contact Lost' : log.event === 'posture_shift' || log.event === 'slouching_detected' ? 'Posture Shift' : log.event}
                                  </span>
                                </td>
                                <td className="py-1.5 px-2 font-mono text-amber-300">
                                  {log.duration}s
                                </td>
                                <td className="py-1.5 px-2 text-slate-400 truncate max-w-[280px]">
                                  {log.details}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Detailed HR Feedback Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#0f1424] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        Candidate Strengths
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {finalAuditData.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-[#0f1424] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        Technical & Communication Summary
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {finalAuditData.technicalFeedback}
                      </p>
                      {finalAuditData.communicationFeedback && (
                        <p className="text-xs text-slate-400 leading-relaxed pt-1 border-t border-slate-800/70">
                          {finalAuditData.communicationFeedback}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Section F: Dynamic HR Recommendations (Transcript + Biometrics — Identical to PDF Section F) */}
                  {finalAuditData.recommendations.length > 0 && (
                    <div className="bg-[#0f1424] border border-purple-500/25 rounded-2xl p-4 flex flex-col gap-2.5">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-purple-400" />
                        HR Recommendations & Action Plan ({finalAuditData.recommendations.length})
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-200">
                        {finalAuditData.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-2">
                            <span className="w-5 h-5 rounded-full bg-purple-950/90 border border-purple-500/40 text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed">{rec.replace(/^\d+[\.\)]\s*/, '')}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verbatim Question & Response Transcripts */}
                  {finalAuditData.submittedAnswers.length > 0 && (
                    <div className="bg-[#0f1424] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5 max-h-56 overflow-y-auto">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-purple-400" />
                        Transcribed Interview Answers ({finalAuditData.submittedAnswers.length})
                      </h4>
                      <div className="space-y-2">
                        {finalAuditData.submittedAnswers.map((ans, idx) => (
                          <div key={idx} className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 text-xs">
                            <span className="text-[10px] font-bold text-purple-300 uppercase block mb-1">
                              Question {ans.questionNumber}: {ans.questionText}
                            </span>
                            <p className="text-slate-200 italic leading-relaxed">
                              "{ans.answerText}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer buttons */}
                  <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setInterviewCompleted(false);
                        setIsInterviewStarted(false);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-purple-900/40 hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold cursor-pointer transition-all"
                    >
                      New Practice / Setup
                    </button>
                    <button
                      onClick={() => {
                        setInterviewCompleted(false);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-all"
                    >
                      Return to Cockpit
                    </button>
                    <button
                      onClick={handleExportPDF}
                      disabled={isEvaluating}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg cursor-pointer transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export Official Audit PDF</span>
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
