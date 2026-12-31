export interface ProctorLog {
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  category?: 'telemetry' | 'interview' | 'speech' | 'hesitation';
}

export type ProctorStatus = 'Face Visible' | 'Face Lost';

export interface InterviewMessage {
  id: string;
  sender: 'hr' | 'candidate' | 'system';
  text: string;
  timestamp: number;
  hesitationMs?: number;
  isFeedback?: boolean;
  questionNumber?: number;
}

export interface HREvaluationScorecard {
  technicalScore: number; // 0 - 100
  communicationScore: number; // 0 - 100
  bodyLanguageScore: number; // 0 - 100
  overallScore: number; // 0 - 100
  verdict: 'Strong Hire' | 'Hire' | 'Lean Hire' | 'Lean No Hire' | 'No Hire';
  summary: string;
  strengths: string[];
  improvements: string[];
  technicalFeedback: string;
  communicationFeedback: string;
  bodyLanguageFeedback: string;
  hesitationAvgSec: number;
  smilesCount: number;
  stressCount: number;
  gazeAwayCount: number;
  postureViolationsCount: number;
  handViolationsCount: number;
  questionAnalysis?: Array<{
    question: string;
    answer: string;
    score: number;
    feedback: string;
  }>;
}

export interface CandidateProfile {
  name: string;
  role: string;
  experienceLevel: string;
  resumeText: string;
  resumeFileName?: string;
}

export interface FaceCalibration {
  isCalibrated: boolean;
  timestamp: number;
  framesSampled: number;
  iod: number; // Inter-ocular distance baseline
  eyebrowHeightBase: number; // Vertical brow-to-eye ratio
  eyebrowFurrowBase: number; // Horizontal inner-brow distance ratio
  mouthWidthBase: number; // Corner-to-corner mouth width ratio
  mouthElevationBase: number; // Lip corner elevation relative to lip center
  mouthGapBase: number; // Neutral lip opening ratio
  headYawBase: number; // Neutral horizontal head pose (degrees)
  headPitchBase: number; // Neutral vertical head pose (degrees)
  headRollBase: number; // Neutral roll tilt (degrees)
  gazeLeftIrisXBase: number; // Relative pupil position in left eye
  gazeLeftIrisYBase: number;
  gazeRightIrisXBase: number; // Relative pupil position in right eye
  gazeRightIrisYBase: number;
  blinkEarBase: number; // Baseline Eye Aspect Ratio
}

export interface BehaviouralObservation {
  id: string;
  type: 'eye_contact' | 'posture' | 'eyebrow' | 'smile' | 'tracking_quality' | 'calibration';
  label: string;
  startTimeSec: number;
  endTimeSec: number;
  durationSec: number;
  measurement: string;
  confidence: 'High' | 'Moderate' | 'Low';
  context: string;
}

export interface TrackingConfidenceState {
  score: number; // 0 - 100
  level: 'High' | 'Moderate' | 'Low';
  faceDetected: boolean;
  landmarksStable: boolean;
  essentialVisible: boolean;
  lightingAcceptable: boolean;
  faceSizeValid: boolean;
}

export type AnswerSubmissionState = 
  | 'idle'             // Waiting for the candidate to start
  | 'listening'        // Candidate is speaking
  | 'pause_detected'   // Speech has stopped temporarily
  | 'countdown'        // Silence timer is running
  | 'resumed'          // Candidate has started speaking again
  | 'ready_to_submit'  // Answer is available for submission
  | 'submitting'       // Answer is being submitted
  | 'submitted'        // Submission is complete
  | 'error';           // Microphone or recognition failure

// ==========================================
// English Communication Practice Types
// ==========================================
export type CommunicationMode = 'everyday_conversation' | 'movie_description' | 'picture_description';

export type CommunicationLanguage = 'English' | 'Malayalam' | 'Hindi' | 'Spanish' | 'French' | 'German';

export interface CommunicationMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: number;
  translationHint?: string;
  hesitationMs?: number;
}

export interface CommunicationMistake {
  originalSnippet: string;
  correctedSnippet: string;
  errorType: string;
  category?: 'Hard Grammatical Error' | 'Natural Phrasing Suggestion';
  explanation: string;
}

export interface NaturalPhrasingSuggestion {
  originalSnippet: string;
  improvedSnippet: string;
  reason: string;
}

export interface CommunicationTurnComparison {
  question: string;
  userAnswer: string;
  correctedNaturalEnglish: string;
  modelFluentResponse: string;
}

export interface CommunicationActionableExercise {
  title: string;
  category: string;
  description: string;
  samplePractice: string;
}

export interface CommunicationEvaluationScorecard {
  overallScore: number | string; // 0 - 100 or "N/A"
  proficiencyLevel: string;
  grammarScore: number | string; // 0 - 100 or "N/A"
  vocabularyScore: number | string; // 0 - 100 or "N/A"
  fluencyScore: number | string; // 0 - 100 or "N/A"
  pronunciationScore: number | string; // "N/A"
  sentenceStructureScore: number | string; // 0 - 100 or "N/A"
  clarityScore: number | string; // 0 - 100 or "N/A"
  summary: string;
  disclaimer?: string;
  sessionTooShort?: boolean;
  hardGrammaticalErrors?: CommunicationMistake[];
  naturalPhrasingSuggestions?: NaturalPhrasingSuggestion[];
  mistakes: CommunicationMistake[];
  turnComparisons: CommunicationTurnComparison[];
  strengths: string[];
  specificWeaknesses: string[];
  actionableExercises: CommunicationActionableExercise[];
  wordsSpoken: number;
  averageHesitationSec: number;
  conversationHistory?: CommunicationMessage[];
}

export interface PictureItem {
  id: string;
  title: string;
  category: 'Kerala Life' | 'Market & Shop' | 'Animals & Nature' | 'Daily Activities' | 'Technology & Home';
  imageUrl: string;
  descriptionPrompt: string;
  contextTips: string[];
  suggestedVocabulary: string[];
}

export interface MovieItem {
  id: string;
  title: string;
  year: number;
  genre: string;
  industry: 'Malayalam' | 'Hollywood' | 'Pan-Indian';
  posterUrl: string;
  tagline: string;
  synopsisBrief: string;
  keyThemes: string[];
  suggestedPhrases: string[];
}


