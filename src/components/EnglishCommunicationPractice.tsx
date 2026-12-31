import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  Sparkles,
  Globe,
  Film,
  Image as ImageIcon,
  Mic,
  MicOff,
  Send,
  Loader2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Square,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Shuffle,
  Eye,
  ChevronDown,
  Info,
  Award,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Sliders,
  Check,
  Cpu
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  CommunicationMode,
  CommunicationLanguage,
  CommunicationMessage,
  CommunicationEvaluationScorecard,
  PictureItem,
  MovieItem,
  AnswerSubmissionState
} from '../types';
import {
  EVERYDAY_SCENARIOS,
  EverydayScenario,
  MOVIE_PAIRS,
  MoviePair,
  PICTURE_ITEMS
} from '../data/communicationData';
import EverydayChatView from './EverydayChatView';
import { HireLensIcon, HireLensWordmark } from './HireLensLogo';

interface EnglishCommunicationPracticeProps {

  onBackToHome: () => void;
  onBackToModes?: () => void;
  candidateName?: string;
  initialMode?: CommunicationMode;
}

// Authoritative name correction helper
function applyNameCorrection(rawText: string, authoritativeName: string = "Sreerag G"): string {
  if (!rawText) return rawText;
  const trimmed = authoritativeName.trim();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  const firstName = parts[0] || 'Sreerag';
  const lastName = parts.slice(1).join(' ') || 'G';

  const regex = new RegExp(`\\b(srirag|shrirag|sreeragh|sreerang|sriragh|sree\\s*rag)\\b(?:\\s+(?:ji|jee|g|gee))?`, 'gi');
  let result = rawText.replace(regex, (match) => {
    if (/g|gee/i.test(match) || match.toLowerCase().includes('ji')) {
      return `${firstName} ${lastName}`;
    }
    return firstName;
  });

  return result;
}

// Sentence splitting helper to handle chunking and cold-starts for custom LibriTTS
function splitIntoSentences(text: string): string[] {
  if (!text) return [];
  const rawSegments = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [text];
  const results: string[] = [];
  for (const raw of rawSegments) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.length > 220) {
      const commaSegments = trimmed.match(/[^,;:]+[,;:]+(?:\s+|$)|[^,;:]+$/g) || [trimmed];
      for (const c of commaSegments) {
        const ct = c.trim();
        if (ct) results.push(ct);
      }
    } else {
      results.push(trimmed);
    }
  }
  return results.length > 0 ? results : [text.trim()];
}

export default function EnglishCommunicationPractice({
  onBackToHome,
  onBackToModes,
  candidateName = "Sreerag G",
  initialMode = 'everyday_conversation'
}: EnglishCommunicationPracticeProps) {
  // Practice Modes & Language State
  const [activeMode, setActiveMode] = useState<CommunicationMode>(initialMode);
  const [selectedLanguage, setSelectedLanguage] = useState<CommunicationLanguage>('English');


  // Mode 1: Everyday Conversation State
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState<number>(0);
  const currentScenario = EVERYDAY_SCENARIOS[selectedScenarioIndex] || EVERYDAY_SCENARIOS[0];

  // Mode 2: Movie Description State
  const [selectedMoviePairIndex, setSelectedMoviePairIndex] = useState<number>(0);
  const currentMoviePair = MOVIE_PAIRS[selectedMoviePairIndex] || MOVIE_PAIRS[0];
  const [selectedMovie, setSelectedMovie] = useState<MovieItem>(currentMoviePair.movieA);

  // Mode 3: Picture Description State
  const [selectedPictureIndex, setSelectedPictureIndex] = useState<number>(0);
  const currentPicture = PICTURE_ITEMS[selectedPictureIndex] || PICTURE_ITEMS[0];

  // Conversation & Flow State
  const [messages, setMessages] = useState<CommunicationMessage[]>([]);
  const messagesRef = useRef<CommunicationMessage[]>([]);
  const [turnIndex, setTurnIndex] = useState<number>(1);
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const isAiGeneratingRef = useRef<boolean>(false);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);

  // Audio Speech Synthesis & Progressive Reveal State
  const [speechSynthesisEnabled, setSpeechSynthesisEnabled] = useState<boolean>(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);
  const [displayedAiText, setDisplayedAiText] = useState<string>("");
  const currentAiFullTextRef = useRef<string>("");
  const progressiveRevealIntervalRef = useRef<any>(null);
  const [currentAiQuestionText, setCurrentAiQuestionText] = useState<string>("");

  // On-Device Piper WASM Web Worker state & Loading Progress
  const ttsWorkerRef = useRef<Worker | null>(null);
  const [ttsDownloadProgress, setTtsDownloadProgress] = useState<number>(0);
  const [ttsModelLoading, setTtsModelLoading] = useState<boolean>(true);
  const [ttsModelStatusText, setTtsModelStatusText] = useState<string>("Checking on-device neural voice cache...");
  const [ttsWorkerReady, setTtsWorkerReady] = useState<boolean>(false);
  const ttsWorkerReadyRef = useRef<boolean>(false);
  const activeSpeechSessionIdRef = useRef<number>(0);

  // Raw PCM Audio Queue for Sequential Playback via native AudioContext
  const activeAudioContextRef = useRef<AudioContext | null>(null);
  const activeAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const pcmQueueRef = useRef<{
    pcmData: Float32Array;
    sampleRate: number;
    sessionId: number;
    utteranceId: string;
    sentenceText: string;
  }[]>([]);
  const isPlayingAudioRef = useRef<boolean>(false);
  const pendingSentencesRef = useRef<number>(0);
  const accumulatedSpokenTextRef = useRef<string>("");
  const simulatedAnimIntervalRef = useRef<any>(null);

  // Speech Recognition & Auto-Submit State
  // Absolute source of truth for candidate answer text (decoupled from render cycles)
  const answerRef = useRef<string>("");
  const [liveAnswerText, setLiveAnswerText] = useState<string>("");
  const liveAnswerTextRef = answerRef;
  const [answerState, setAnswerState] = useState<AnswerSubmissionState>('idle');
  const answerStateRef = useRef<AnswerSubmissionState>('idle');
  const [silenceThreshold, setSilenceThreshold] = useState<number>(8); // Default 8s
  const silenceThresholdRef = useRef<number>(8);
  const [countdownSecondsLeft, setCountdownSecondsLeft] = useState<number>(8);
  const countdownIntervalRef = useRef<any>(null);
  const autoSubmitTimerRef = useRef<any>(null);
  const pauseDebounceTimerRef = useRef<any>(null);
  const lastProcessedTextRef = useRef<string>("");
  const isManualEditRef = useRef<boolean>(false);
  const isSubmittingRef = useRef<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const isRecognitionActiveRef = useRef<boolean>(false);
  const shouldBeListeningRef = useRef<boolean>(false);
  const hasSpokenInitialGreetingRef = useRef<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);

  // Audio Activity Simulation / Waveform
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Evaluation & Scorecard State
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [scorecard, setScorecard] = useState<CommunicationEvaluationScorecard | null>(null);
  const [showEvaluationModal, setShowEvaluationModal] = useState<boolean>(false);
  const [evaluationTab, setEvaluationTab] = useState<'overview' | 'mistakes' | 'comparisons' | 'drills' | 'transcript'>('overview');
  const [evaluatedChatHistory, setEvaluatedChatHistory] = useState<CommunicationMessage[]>([]);

  // Auto-Expanding Textarea Ref
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Keep liveAnswerTextRef synced and dynamically auto-resize textarea
  useEffect(() => {
    liveAnswerTextRef.current = liveAnswerText;
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [liveAnswerText]);

  // Audio Waveform Animation Loop
  useEffect(() => {
    const updateWave = () => {
      if (isAiSpeakingRef.current) {
        setAudioLevel(Math.floor(Math.random() * 65 + 30));
      } else if (isListening && liveAnswerTextRef.current.length > 0) {
        setAudioLevel(Math.floor(Math.random() * 30 + 10));
      } else {
        setAudioLevel(0);
      }
      animationFrameRef.current = requestAnimationFrame(updateWave);
    };

    animationFrameRef.current = requestAnimationFrame(updateWave);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isListening]);

  // Web Audio Context Singleton for Movie/Picture practice sessions
  const getOrCreateAudioContext = useCallback(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!activeAudioContextRef.current || activeAudioContextRef.current.state === 'closed') {
      activeAudioContextRef.current = new AudioContextClass();
    }
    return activeAudioContextRef.current;
  }, []);

  // Stop any ongoing audio playback and reset queue/indicators
  const stopAnyPlayingAudio = useCallback(() => {
    activeSpeechSessionIdRef.current += 1;
    pcmQueueRef.current = [];
    isPlayingAudioRef.current = false;
    pendingSentencesRef.current = 0;

    if (ttsWorkerRef.current) {
      try {
        ttsWorkerRef.current.postMessage({ type: 'CANCEL', sessionId: activeSpeechSessionIdRef.current });
      } catch {}
    }

    if (activeAudioSourceRef.current) {
      try {
        activeAudioSourceRef.current.stop();
        activeAudioSourceRef.current.disconnect();
      } catch {}
      activeAudioSourceRef.current = null;
    }

    if (progressiveRevealIntervalRef.current) {
      clearInterval(progressiveRevealIntervalRef.current);
      progressiveRevealIntervalRef.current = null;
    }
    if (simulatedAnimIntervalRef.current) {
      clearInterval(simulatedAnimIntervalRef.current);
      simulatedAnimIntervalRef.current = null;
    }

    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;
    setAudioLevel(0);
  }, []);

  // Smart Microphone Control Functions (Task 2)
  const startMicrophone = useCallback(() => {
    shouldBeListeningRef.current = true;
    setIsListening(true);
    if (!recognitionRef.current) return;
    if (!isRecognitionActiveRef.current) {
      try {
        recognitionRef.current.start();
        isRecognitionActiveRef.current = true;
      } catch (err) {}
    }
  }, []);

  const stopMicrophone = useCallback(() => {
    shouldBeListeningRef.current = false;
    setIsListening(false);
    if (!recognitionRef.current) return;
    if (isRecognitionActiveRef.current) {
      try {
        recognitionRef.current.stop();
        isRecognitionActiveRef.current = false;
      } catch (err) {}
    }
  }, []);

  const toggleMicrophone = useCallback(() => {
    if (isListening) {
      stopMicrophone();
    } else {
      startMicrophone();
    }
  }, [isListening, startMicrophone, stopMicrophone]);

  // Sequential Playback of Raw Float32 PCM Audio Chunks generated by the WASM Worker
  const playNextPcmChunk = useCallback(() => {
    if (pcmQueueRef.current.length === 0) {
      if (pendingSentencesRef.current <= 0) {
        if (simulatedAnimIntervalRef.current) {
          clearInterval(simulatedAnimIntervalRef.current);
          simulatedAnimIntervalRef.current = null;
        }
        setIsAiSpeaking(false);
        isAiSpeakingRef.current = false;
        setAudioLevel(0);
        setDisplayedAiText(currentAiFullTextRef.current);
        isPlayingAudioRef.current = false;

        if (progressiveRevealIntervalRef.current) {
          clearInterval(progressiveRevealIntervalRef.current);
          progressiveRevealIntervalRef.current = null;
        }

        // Auto-Toggle Logic: Automatically start microphone when AI's Piper TTS audio finishes playing
        startMicrophone();
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      } else {
        isPlayingAudioRef.current = false;
      }
      return;
    }

    const chunk = pcmQueueRef.current.shift()!;
    if (chunk.sessionId !== activeSpeechSessionIdRef.current) {
      playNextPcmChunk();
      return;
    }

    // Auto-Toggle Logic: Pause/stop microphone when AI begins speaking audio
    stopMicrophone();

    isPlayingAudioRef.current = true;
    setIsAiSpeaking(true);
    isAiSpeakingRef.current = true;

    const audioCtx = getOrCreateAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const audioBuffer = audioCtx.createBuffer(1, chunk.pcmData.length, chunk.sampleRate);
    audioBuffer.getChannelData(0).set(chunk.pcmData);

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    activeAudioSourceRef.current = source;

    // Subtitle word reveal synced with duration of this audio chunk
    accumulatedSpokenTextRef.current += (accumulatedSpokenTextRef.current ? " " : "") + chunk.sentenceText;
    const sentenceWords = chunk.sentenceText.split(/\s+/).filter(Boolean);
    const durationMs = audioBuffer.duration * 1000;
    const msPerWord = Math.max(80, Math.floor(durationMs / Math.max(1, sentenceWords.length)));
    let currentWordIdx = 0;

    if (progressiveRevealIntervalRef.current) {
      clearInterval(progressiveRevealIntervalRef.current);
    }
    progressiveRevealIntervalRef.current = setInterval(() => {
      currentWordIdx++;
      if (currentWordIdx <= sentenceWords.length) {
        const prefix = accumulatedSpokenTextRef.current.slice(0, accumulatedSpokenTextRef.current.lastIndexOf(chunk.sentenceText));
        const currentSentencePart = sentenceWords.slice(0, currentWordIdx).join(' ');
        setDisplayedAiText((prefix + " " + currentSentencePart).trim());
      } else {
        if (progressiveRevealIntervalRef.current) {
          clearInterval(progressiveRevealIntervalRef.current);
          progressiveRevealIntervalRef.current = null;
        }
      }
    }, msPerWord);

    // Audio level oscillation during playback
    let tick = 0;
    if (simulatedAnimIntervalRef.current) {
      clearInterval(simulatedAnimIntervalRef.current);
    }
    simulatedAnimIntervalRef.current = setInterval(() => {
      if (!isPlayingAudioRef.current) {
        setAudioLevel(0);
        return;
      }
      tick += 0.32;
      const wave = Math.sin(tick * 3.4) * 0.45 + Math.sin(tick * 5.2) * 0.3 + 0.25;
      const level = Math.max(15, Math.min(90, Math.round(wave * 70 + 20)));
      setAudioLevel(level);
    }, 50);

    source.onended = () => {
      pendingSentencesRef.current = Math.max(0, pendingSentencesRef.current - 1);
      playNextPcmChunk();
    };

    source.start(0);
  }, [getOrCreateAudioContext]);

  // Handle incoming raw PCM Float32Array from Web Worker
  const handleWorkerAudioChunk = useCallback((
    pcmData: Float32Array,
    sampleRate: number,
    sessionId: number,
    utteranceId: string,
    sentenceText: string
  ) => {
    if (sessionId !== activeSpeechSessionIdRef.current || !isAiSpeakingRef.current) return;

    pcmQueueRef.current.push({
      pcmData,
      sampleRate,
      sessionId,
      utteranceId,
      sentenceText: sentenceText || "",
    });

    if (!isPlayingAudioRef.current) {
      playNextPcmChunk();
    }
  }, [playNextPcmChunk]);

  // Master On-Device AI Speech Synthesizer using Piper WASM (Strictly Bypasses native Web Speech API)
  const speakAiText = useCallback((text: string) => {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();
    currentAiFullTextRef.current = cleanText;
    setCurrentAiQuestionText(cleanText);

    // Concurrency lock: Stop prior audio and reset queue before new speech
    stopAnyPlayingAudio();
    const sessionId = ++activeSpeechSessionIdRef.current;
    accumulatedSpokenTextRef.current = "";
    setDisplayedAiText("");

    if (!speechSynthesisEnabled) {
      setDisplayedAiText(cleanText);
      return;
    }

    // Stop microphone automatically when AI starts speaking (Task 2)
    stopMicrophone();

    // Strictly on-device Piper WASM TTS engine (Zero native SpeechSynthesis)
    if (ttsWorkerRef.current) {
      const sentences = splitIntoSentences(cleanText);
      pendingSentencesRef.current = sentences.length;

      for (let i = 0; i < sentences.length; i++) {
        ttsWorkerRef.current.postMessage({
          type: 'SYNTHESIZE',
          text: sentences[i],
          sessionId,
          utteranceId: `utt_${sessionId}_${i}`,
        });
      }
      return;
    }

    setDisplayedAiText(cleanText);
    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;
  }, [speechSynthesisEnabled, stopAnyPlayingAudio, stopMicrophone]);

  // Initialize Dedicated Piper WASM Web Worker for Communication Suite
  useEffect(() => {
    try {
      const worker = new Worker(new URL('../workers/tts.worker.ts', import.meta.url), { type: 'module' });
      ttsWorkerRef.current = worker;

      worker.onmessage = (event: MessageEvent) => {
        const { type, percent, status, voiceId, sampleRate, pcmData, sessionId, utteranceId, text, message } = event.data || {};

        if (type === 'PROGRESS') {
          setTtsDownloadProgress(percent ?? 0);
          setTtsModelStatusText(status || '');
          if (percent >= 100) {
            setTimeout(() => setTtsModelLoading(false), 800);
          }
        } else if (type === 'READY') {
          setTtsWorkerReady(true);
          ttsWorkerReadyRef.current = true;
          setTtsModelLoading(false);
          setTtsDownloadProgress(100);
          console.log(`[Communication Practice WASM] Engine ready: ${voiceId} at ${sampleRate}Hz`);

          // Task 1: Read Initial Greeting via Piper WASM as soon as voice engine is ready
          if (!hasSpokenInitialGreetingRef.current && messagesRef.current.length > 0 && messagesRef.current[0].sender === 'ai') {
            hasSpokenInitialGreetingRef.current = true;
            speakAiText(messagesRef.current[0].text);
          }
        } else if (type === 'AUDIO_CHUNK') {
          handleWorkerAudioChunk(pcmData, sampleRate, sessionId, utteranceId, text);
        } else if (type === 'ERROR') {
          console.warn('[Communication Practice WASM error]:', message);
        }
      };

      worker.onerror = (err) => {
        console.warn('[Communication Practice WASM worker error]:', err);
        setTtsModelLoading(false);
      };

      worker.postMessage({ type: 'INIT', voiceId: 'en_US-hfc_female-medium' });

      return () => {
        worker.terminate();
        ttsWorkerRef.current = null;
      };
    } catch (err) {
      console.warn('[Communication Practice Worker setup failed]:', err);
      setTtsModelLoading(false);
    }
  }, [handleWorkerAudioChunk, speakAiText]);

  // Interrupt AI Speaking immediately
  const handleInterruptAi = useCallback(() => {
    stopAnyPlayingAudio();
    setDisplayedAiText(currentAiFullTextRef.current || currentAiQuestionText);
    startMicrophone();
    setAnswerState('listening');
    answerStateRef.current = 'listening';
  }, [currentAiQuestionText, startMicrophone, stopAnyPlayingAudio]);

  // Cancel Auto-Submit Countdown
  const cancelCountdown = useCallback((reason: 'resumed' | 'manual_cancel' | 'manual_edit' = 'manual_cancel') => {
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

    if (reason === 'resumed') {
      setAnswerState('listening');
      answerStateRef.current = 'listening';
    } else if (reason === 'manual_edit') {
      if (answerStateRef.current !== 'submitting') {
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      }
    } else {
      setAnswerState('idle');
      answerStateRef.current = 'idle';
    }
  }, []);

  // Forward ref for submitUserAnswer to resolve circular hook references
  const submitUserAnswerRef = useRef<(text: string) => void>(() => {});

  // Task 3: 8-Second Auto-Submit Timer & Debounce for Input Box
  const handleUserInputChange = useCallback((rawText: string) => {
    const clean = applyNameCorrection(rawText, candidateName);
    answerRef.current = clean;
    setLiveAnswerText(clean);
    isManualEditRef.current = true;

    // Whenever a new word is added, clear any existing timers (Debounce)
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

    const trimmed = clean.trim();
    if (!trimmed || isSubmittingRef.current || isAiSpeakingRef.current || isAiGeneratingRef.current) {
      if (answerStateRef.current === 'countdown') {
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      }
      return;
    }

    // Start 8-second countdown timer
    const delaySec = silenceThresholdRef.current > 0 ? silenceThresholdRef.current : 8;
    setAnswerState('countdown');
    answerStateRef.current = 'countdown';
    setCountdownSecondsLeft(delaySec);

    let secRemaining = delaySec;
    countdownIntervalRef.current = setInterval(() => {
      if (isSubmittingRef.current || isAiSpeakingRef.current || isAiGeneratingRef.current) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        return;
      }

      secRemaining -= 1;
      setCountdownSecondsLeft(secRemaining);

      if (secRemaining <= 0) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
      }
    }, 1000);

    // If no new words are added for 8 seconds, automatically trigger the submit function
    autoSubmitTimerRef.current = setTimeout(() => {
      const textToSubmit = liveAnswerTextRef.current.trim();
      if (textToSubmit && !isSubmittingRef.current && !isAiGeneratingRef.current) {
        submitUserAnswerRef.current(textToSubmit);
      }
    }, delaySec * 1000);
  }, [candidateName]);

  // Submit User Answer
  const submitUserAnswer = useCallback(async (answer: string) => {
    const cleanAnswer = applyNameCorrection(answer.trim(), candidateName);
    if (!cleanAnswer || isSubmittingRef.current || isAiGeneratingRef.current) return;

    // Automatically stop microphone during AI turn
    stopMicrophone();
    stopAnyPlayingAudio();
    isSubmittingRef.current = true;
    cancelCountdown('manual_cancel');
    setAnswerState('submitting');
    answerStateRef.current = 'submitting';

    const userMsg: CommunicationMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: cleanAnswer,
      timestamp: Date.now(),
    };

    const updated = [...messagesRef.current, userMsg];
    messagesRef.current = updated;
    setMessages(updated);

    // Clear live answer input for next turn
    setLiveAnswerText("");
    liveAnswerTextRef.current = "";
    lastProcessedTextRef.current = "";

    setIsAiGenerating(true);
    isAiGeneratingRef.current = true;
    setDisplayedAiText("");

    const abortController = new AbortController();
    const abortTimeout = setTimeout(() => {
      abortController.abort();
    }, 20000);

    try {
      // Call streaming backend endpoint
      const res = await fetch('/api/communication/chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({
          mode: activeMode,
          conversationHistory: updated,
          userAnswer: cleanAnswer,
          turnIndex: turnIndex + 1,
          scenarioTitle: currentScenario.title,
          scenarioContext: currentScenario.situationContext,
          selectedMovie: selectedMovie.title,
          pictureTitle: currentPicture.title,
          language: selectedLanguage,
        }),
      });

      clearTimeout(abortTimeout);

      if (!res.body) {
        throw new Error('Streaming not supported');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullText = '';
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
            }
            if (parsed.done && parsed.fullText) {
              fullText = parsed.fullText;
            }
          } catch {}
        }
      }

      const finalAiText = fullText.trim() || "Thank you for sharing your thoughts! Could you explain that in a bit more detail?";
      
      const aiMsg: CommunicationMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: finalAiText,
        timestamp: Date.now(),
      };

      const finalHistory = [...messagesRef.current, aiMsg];
      messagesRef.current = finalHistory;
      setMessages(finalHistory);
      setTurnIndex(prev => prev + 1);

      speakAiText(finalAiText);
    } catch (err: any) {
      clearTimeout(abortTimeout);
      console.warn("Communication chat error:", err.message);
      const fallbackAi = "That's a very clear description! What other details or thoughts stood out to you?";
      const aiMsg: CommunicationMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: fallbackAi,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, aiMsg]);
      setTurnIndex(prev => prev + 1);
      speakAiText(fallbackAi);
    } finally {
      clearTimeout(abortTimeout);
      setIsAiGenerating(false);
      isAiGeneratingRef.current = false;
      isSubmittingRef.current = false;
      setAnswerState('idle');
      answerStateRef.current = 'idle';
    }
  }, [activeMode, candidateName, currentPicture.title, currentScenario.title, selectedLanguage, selectedMovie.title, speakAiText, turnIndex, cancelCountdown, stopAnyPlayingAudio, stopMicrophone]);

  // Sync ref
  submitUserAnswerRef.current = submitUserAnswer;

  // Setup Web Speech Recognition (Task 2)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.lang = selectedLanguage === 'Malayalam' ? 'ml-IN' : selectedLanguage === 'Hindi' ? 'hi-IN' : 'en-US';

    recognition.onstart = () => {
      isRecognitionActiveRef.current = true;
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      if (isAiGeneratingRef.current || isAiSpeakingRef.current) return;

      let newFinalText = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal || recognition.interimResults === false) {
          const rawChunk = item[0]?.transcript || "";
          const corrected = applyNameCorrection(rawChunk.trim(), candidateName);
          if (corrected) {
            newFinalText += (newFinalText ? " " : "") + corrected;
          }
        }
      }
      if (!newFinalText) return;

      // Append directly to the ref (absolute source of truth)
      answerRef.current = (answerRef.current + " " + newFinalText).trim();

      // Update UI state from the ref
      setLiveAnswerText(answerRef.current);

      // Clear any pending timers (Debounce)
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

      setAnswerState('listening');
      answerStateRef.current = 'listening';

      // Start auto-submit countdown timer when candidate pauses
      const delaySec = silenceThresholdRef.current > 0 ? silenceThresholdRef.current : 8;
      pauseDebounceTimerRef.current = setTimeout(() => {
        if (isSubmittingRef.current || isAiSpeakingRef.current || isAiGeneratingRef.current) return;
        const currentText = liveAnswerTextRef.current.trim();
        if (currentText.length >= 2) {
          setAnswerState('countdown');
          answerStateRef.current = 'countdown';
          setCountdownSecondsLeft(delaySec);

          let secRemaining = delaySec;
          countdownIntervalRef.current = setInterval(() => {
            if (isSubmittingRef.current || isAiSpeakingRef.current || isAiGeneratingRef.current) {
              if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
                countdownIntervalRef.current = null;
              }
              return;
            }
            secRemaining -= 1;
            setCountdownSecondsLeft(secRemaining);
            if (secRemaining <= 0) {
              if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
                countdownIntervalRef.current = null;
              }
              const finalVal = liveAnswerTextRef.current.trim();
              if (finalVal.length >= 2 && !isSubmittingRef.current) {
                submitUserAnswerRef.current(finalVal);
              }
            }
          }, 1000);
        }
      }, 1500);
    };

    recognition.onend = () => {
      isRecognitionActiveRef.current = false;
      if (shouldBeListeningRef.current && !isAiSpeakingRef.current && !isAiGeneratingRef.current && !isSubmittingRef.current) {
        try {
          recognition.start();
          isRecognitionActiveRef.current = true;
          setIsListening(true);
        } catch (e) {}
      } else {
        setIsListening(false);
      }
    };

    recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed') {
        shouldBeListeningRef.current = false;
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.stop(); } catch {}
    };
  }, [candidateName, selectedLanguage, handleUserInputChange]);

  // Initialize Mode / Reset Session
  const initModeSession = useCallback((mode: CommunicationMode) => {
    stopAnyPlayingAudio();
    setActiveMode(mode);
    setTurnIndex(1);
    setSessionCompleted(false);
    setScorecard(null);
    setShowEvaluationModal(false);
    setLiveAnswerText("");
    liveAnswerTextRef.current = "";
    lastProcessedTextRef.current = "";
    cancelCountdown('manual_cancel');

    // Everyday conversation is handled exclusively inside EverydayChatView
    if (mode === 'everyday_conversation') {
      return;
    }

    let initialPrompt = "";
    if (mode === 'movie_description') {
      initialPrompt = `Welcome to Movie Description practice! You selected "${selectedMovie.title}" (${selectedMovie.industry}, ${selectedMovie.year}). Could you walk me through the main plot and describe the central conflict the characters face in English?`;
    } else {
      initialPrompt = `Welcome to Picture Description practice! Looking at this image of "${currentPicture.title}", please describe what you observe: the foreground subject, background elements, colors, and the overall mood in English.`;
    }

    const firstMsg: CommunicationMessage = {
      id: `ai_init_${Date.now()}`,
      sender: 'ai',
      text: initialPrompt,
      timestamp: Date.now(),
    };

    messagesRef.current = [firstMsg];
    setMessages([firstMsg]);

    // Task 1: Read Initial Greeting via Piper WASM
    hasSpokenInitialGreetingRef.current = true;
    speakAiText(initialPrompt);
  }, [cancelCountdown, currentPicture.title, selectedMovie.industry, selectedMovie.title, selectedMovie.year, speakAiText, stopAnyPlayingAudio]);

  // Task 1: Watchdog to guarantee initial prompt is spoken when worker is ready
  useEffect(() => {
    if (activeMode !== 'everyday_conversation' && ttsWorkerReady && !hasSpokenInitialGreetingRef.current && messages.length > 0 && messages[0].sender === 'ai') {
      hasSpokenInitialGreetingRef.current = true;
      speakAiText(messages[0].text);
    }
  }, [activeMode, ttsWorkerReady, messages, speakAiText]);

  // Initial mount trigger or mode change
  useEffect(() => {
    if (initialMode && initialMode !== activeMode) {
      setActiveMode(initialMode);
      initModeSession(initialMode);
    } else {
      initModeSession(activeMode);
    }
  }, [initialMode]);

  // Unmount cleanup to stop any playing audio
  useEffect(() => {
    return () => {
      stopAnyPlayingAudio();
    };
  }, [stopAnyPlayingAudio]);


  // Request Honest Evaluation from Backend
  const handleRequestEvaluation = async (overrideHistory?: CommunicationMessage[]) => {
    setIsEvaluating(true);
    setShowEvaluationModal(true);
    const historyToEvaluate = overrideHistory && overrideHistory.length > 0 ? overrideHistory : messagesRef.current;
    setEvaluatedChatHistory(historyToEvaluate);

    try {
      const res = await fetch('/api/communication/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeMode,
          conversationHistory: historyToEvaluate,
          candidateName,
          scenarioTitle: currentScenario?.title || "",
          scenarioContext: currentScenario?.situationContext || "",
        }),
      });

      const data = await res.json();
      if (data.success && data.scorecard) {
        if (!data.scorecard.conversationHistory || data.scorecard.conversationHistory.length === 0) {
          data.scorecard.conversationHistory = historyToEvaluate;
        }
        setScorecard(data.scorecard);
      } else {
        throw new Error('No scorecard returned');
      }
    } catch (err: any) {
      console.warn("Evaluation fetch notice:", err.message);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Export PDF Report
  const handleExportPdf = () => {
    if (!scorecard) return;
    const doc = new jsPDF();
    doc.setProperties({
      title: 'HireLens English Fluency Evaluation Report',
      subject: 'English Communication Fluency Evaluation',
      author: 'HireLens',
      creator: 'HireLens',
    });

    doc.setFillColor(7, 11, 20);
    doc.rect(0, 0, 210, 297, 'F');

    doc.setTextColor(168, 85, 247);
    doc.setFontSize(20);
    doc.text("HireLens - English Fluency Evaluation Report", 14, 20);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(10);
    doc.text(`Learner: ${candidateName} | Mode: ${activeMode.replace('_', ' ').toUpperCase()} | Date: ${new Date().toLocaleDateString()}`, 14, 28);

    doc.setDrawColor(51, 65, 85);
    doc.line(14, 32, 196, 32);

    let yPos = 42;

    const checkPageBreak = (neededHeight: number = 20) => {
      if (yPos + neededHeight > 275) {
        doc.addPage();
        doc.setFillColor(7, 11, 20);
        doc.rect(0, 0, 210, 297, 'F');
        yPos = 20;
      }
    };

    if (scorecard.disclaimer || scorecard.sessionTooShort) {
      doc.setFillColor(69, 26, 3);
      doc.roundedRect(14, yPos - 5, 182, 14, 2, 2, 'F');
      doc.setTextColor(251, 191, 36);
      doc.setFontSize(9);
      doc.text(`NOTE: ${scorecard.disclaimer || "Session too short for comprehensive fluency analysis (<15 words)."}`, 18, yPos + 4);
      yPos += 18;
    }

    const fmt = (val: any) => (val === 'N/A' || val === undefined ? 'N/A' : `${val}%`);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    const overallDisplay = scorecard.overallScore === 'N/A' ? 'N/A' : `${scorecard.overallScore}/100`;
    doc.text(`Overall Score: ${overallDisplay} (${scorecard.proficiencyLevel})`, 14, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text(`Grammar: ${fmt(scorecard.grammarScore)} | Vocabulary: ${fmt(scorecard.vocabularyScore)} | Fluency: ${fmt(scorecard.fluencyScore)}`, 14, yPos);
    yPos += 6;
    doc.text(`Sentence Structure: ${fmt(scorecard.sentenceStructureScore)} | Clarity: ${fmt(scorecard.clarityScore)} | Pronunciation: N/A`, 14, yPos);
    yPos += 12;

    doc.setFontSize(12);
    doc.setTextColor(6, 182, 212);
    doc.text("Executive Summary", 14, yPos);
    yPos += 7;
    doc.setFontSize(9);
    doc.setTextColor(226, 232, 240);
    const splitSummary = doc.splitTextToSize(scorecard.summary, 180);
    for (const line of splitSummary) {
      checkPageBreak(8);
      doc.text(line, 14, yPos);
      yPos += 4.5;
    }
    yPos += 5;

    // Hard Grammatical Errors & Natural Phrasing Suggestions
    const hardErrors = scorecard.hardGrammaticalErrors || scorecard.mistakes.filter(m => m.category === 'Hard Grammatical Error');
    const phrasingSugs = scorecard.naturalPhrasingSuggestions || [];

    if (hardErrors.length > 0) {
      checkPageBreak(25);
      doc.setFontSize(11);
      doc.setTextColor(244, 63, 94);
      doc.text("Hard Grammatical Errors", 14, yPos);
      yPos += 6;

      hardErrors.slice(0, 3).forEach((m, idx) => {
        checkPageBreak(22);
        doc.setFontSize(9);
        doc.setTextColor(251, 113, 133);
        doc.text(`${idx + 1}. [${m.errorType}] "${m.originalSnippet}"`, 14, yPos);
        doc.setTextColor(52, 211, 153);
        doc.text(`   → Corrected: "${m.correctedSnippet}"`, 14, yPos + 4);
        doc.setTextColor(148, 163, 184);
        const exp = doc.splitTextToSize(`   Why: ${m.explanation}`, 175);
        doc.text(exp, 14, yPos + 8);
        yPos += 10 + exp.length * 4;
      });
    }

    if (phrasingSugs.length > 0) {
      checkPageBreak(25);
      doc.setFontSize(11);
      doc.setTextColor(245, 158, 11);
      doc.text("Natural Phrasing Suggestions (Style & Regional Polish)", 14, yPos);
      yPos += 6;

      phrasingSugs.slice(0, 3).forEach((sug, idx) => {
        checkPageBreak(22);
        doc.setFontSize(9);
        doc.setTextColor(253, 230, 138);
        doc.text(`${idx + 1}. What was said: "${sug.originalSnippet}"`, 14, yPos);
        doc.setTextColor(34, 211, 238);
        doc.text(`   → More Natural: "${sug.improvedSnippet}"`, 14, yPos + 4);
        doc.setTextColor(148, 163, 184);
        const reason = doc.splitTextToSize(`   Tip: ${sug.reason}`, 175);
        doc.text(reason, 14, yPos + 8);
        yPos += 10 + reason.length * 4;
      });
    }

    if (scorecard.actionableExercises?.length > 0) {
      checkPageBreak(25);
      doc.setFontSize(11);
      doc.setTextColor(168, 85, 247);
      doc.text("Recommended Targeted Drills", 14, yPos);
      yPos += 6;
      scorecard.actionableExercises.slice(0, 2).forEach((ex) => {
        checkPageBreak(18);
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(`• ${ex.title} (${ex.category})`, 14, yPos);
        doc.setTextColor(203, 213, 225);
        const desc = doc.splitTextToSize(ex.description, 175);
        doc.text(desc, 18, yPos + 4);
        yPos += 6 + desc.length * 4;
      });
    }

    // =========================================================================
    // SECTION: CONVERSATION TRANSCRIPT (Chronological Record of Prompts & Answers)
    // =========================================================================
    checkPageBreak(30);
    doc.setDrawColor(51, 65, 85);
    doc.line(14, yPos, 196, yPos);
    yPos += 8;

    doc.setFontSize(12);
    doc.setTextColor(34, 211, 238); // Cyan
    doc.text("SECTION: CONVERSATION TRANSCRIPT", 14, yPos);
    yPos += 7;

    const transcriptToExport = (scorecard.conversationHistory && scorecard.conversationHistory.length > 0)
      ? scorecard.conversationHistory
      : (evaluatedChatHistory.length > 0 ? evaluatedChatHistory : messagesRef.current);

    if (!transcriptToExport || transcriptToExport.length === 0) {
      checkPageBreak(15);
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("No conversation transcript recorded for this session.", 14, yPos);
      yPos += 8;
    } else {
      transcriptToExport.forEach((msg, idx) => {
        const isUser = msg.sender === 'user' || msg.sender === 'candidate';
        const speakerLabel = isUser
          ? `[Turn ${idx + 1}] LEARNER (${candidateName})`
          : `[Turn ${idx + 1}] AI CONVERSATION PARTNER`;
        const timeStr = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
        const headerText = timeStr ? `${speakerLabel} • ${timeStr}` : speakerLabel;

        checkPageBreak(22);

        doc.setFontSize(9);
        if (isUser) {
          doc.setTextColor(52, 211, 153); // Emerald/Mint
        } else {
          doc.setTextColor(168, 85, 247); // Purple
        }
        doc.text(headerText, 14, yPos);
        yPos += 4.5;

        doc.setFontSize(9);
        doc.setTextColor(241, 245, 249);
        const wrappedLines = doc.splitTextToSize(`"${msg.text || ''}"`, 178);
        for (const line of wrappedLines) {
          checkPageBreak(7);
          doc.text(line, 18, yPos);
          yPos += 4.5;
        }
        yPos += 3;
      });
    }

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(30, 41, 59);
      doc.line(14, 286, 196, 286);
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text("HireLens - AI Interview & Communication Studio", 14, 292);
      doc.text(`Page ${p} of ${totalPages}`, 196, 292, { align: "right" });
    }

    doc.save(`${candidateName.replace(/\s+/g, '_') || 'Learner'}_HireLens_English_Evaluation_Report.pdf`);
  };

  return (
    <div className="flex-1 flex flex-col justify-between overflow-hidden relative text-slate-100">
      {activeMode === 'everyday_conversation' ? (
        <EverydayChatView
          onBack={onBackToModes || onBackToHome}
          onEndSession={(hist) => handleRequestEvaluation(hist)}
          candidateName={candidateName}
          selectedLanguage={selectedLanguage}
          onChangeLanguage={setSelectedLanguage}
        />
      ) : (
        <>
          {/* =========================================================================
              1. HEADER BAR: Modes Return, Mode Switching & Language
              ========================================================================= */}
          <header className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-slate-800/80 shrink-0">

        <div className="flex items-center gap-2">
          {/* Back to Modes Button */}
          {onBackToModes && (
            <button
              onClick={onBackToModes}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091122] hover:bg-slate-800/90 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
              title="Return to Mode Selection"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
              <span>Modes</span>
            </button>
          )}

          {/* Back to Home Button */}
          <button
            onClick={onBackToHome}
            type="button"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
            title="Return to HireLens Home"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Home</span>
          </button>

          {/* HireLens Compact Brand Mark */}
          <div className="hidden lg:flex items-center gap-1.5 pl-1 pr-1.5 border-r border-slate-800/80">
            <HireLensIcon className="w-6 h-6 shrink-0" />
            <HireLensWordmark className="text-sm" />
          </div>

          {/* Mode Switching Pills */}
          <div className="flex items-center gap-1 bg-[#090e1c] border border-slate-800/90 rounded-xl p-0.5 ml-1">
            <button
              onClick={() => initModeSession('everyday_conversation')}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeMode === 'everyday_conversation'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="w-3 h-3 text-cyan-400" />
              <span>Everyday Chat</span>
            </button>

            <button
              onClick={() => initModeSession('movie_description')}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeMode === 'movie_description'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Film className="w-3 h-3 text-purple-400" />
              <span>Movie Description</span>
            </button>

            <button
              onClick={() => initModeSession('picture_description')}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeMode === 'picture_description'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-3 h-3 text-emerald-400" />
              <span>Picture Description</span>
            </button>
          </div>
        </div>

        {/* Right Tools: Candidate Pill, Language Picker & Evaluation Button */}
        <div className="flex items-center gap-2">
          {/* Candidate Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0a1020] border border-slate-800 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="text-slate-400">Candidate:</span>
            <span className="text-white font-bold">{candidateName}</span>
          </div>

          {/* Practice Language */}
          <div className="flex items-center gap-1.5 bg-[#0a1020] border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <Globe className="w-3 h-3 text-cyan-400 shrink-0" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value as CommunicationLanguage)}
              className="bg-transparent text-slate-200 font-semibold outline-none cursor-pointer text-[11px]"
            >
              <option value="English" className="bg-slate-900">English Practice</option>
              <option value="Malayalam" className="bg-slate-900">Malayalam (മലയാളം)</option>
              <option value="Hindi" className="bg-slate-900">Hindi (हिन्दी)</option>
              <option value="Spanish" className="bg-slate-900">Spanish (Español)</option>
              <option value="French" className="bg-slate-900">French (Français)</option>
              <option value="German" className="bg-slate-900">German (Deutsch)</option>
            </select>
          </div>

          {/* Evaluate Button */}
          <button
            onClick={handleRequestEvaluation}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 via-purple-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-600/20 cursor-pointer active:scale-95 transition-all"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Finish & View Evaluation</span>
          </button>
        </div>
      </header>

      {/* Subtle Loading/Progress Bar for On-Device Piper WASM Model (Initial Load) */}
      {ttsModelLoading && (
        <div className="shrink-0 my-1 px-3 py-1.5 rounded-xl bg-[#091224]/90 border border-cyan-500/30 backdrop-blur-md flex items-center justify-between gap-3 text-xs shadow-lg transition-all duration-300">
          <div className="flex items-center gap-2 text-cyan-300 font-medium truncate">
            <Cpu className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
            <span className="truncate">{ttsModelStatusText || `Loading On-Device Voice Engine: ${ttsDownloadProgress}%`}</span>
          </div>
          <div className="flex items-center gap-2 w-36 sm:w-48 shrink-0">
            <div className="flex-1 h-1.5 rounded-full bg-slate-800/90 overflow-hidden border border-cyan-500/20">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(5, Math.min(100, ttsDownloadProgress))}%` }}
              />
            </div>
            <span className="text-[11px] font-mono text-cyan-200 shrink-0">{ttsDownloadProgress}%</span>
          </div>
        </div>
      )}

      {/* =========================================================================
          2. FACE-TO-FACE CONVERSATIONAL ARENA (Opposite Layout)
          ========================================================================= */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 overflow-hidden">
        
        {/* =====================================================================
            LEFT COLUMN: AI CONVERSATION PARTNER SEATED OPPOSITE (5 Cols)
            ===================================================================== */}
        <div className="lg:col-span-5 flex flex-col gap-2.5 overflow-hidden">
          
          {/* Card A: AI Avatar Seated Opposite & Spoken Speech Bubble */}
          <div className="rounded-2xl bg-gradient-to-b from-[#0a1124] to-[#070b16] border border-cyan-500/30 p-3 sm:p-3.5 shadow-[0_0_20px_rgba(6,182,212,0.1)] flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/30">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-xs font-extrabold text-white tracking-wide uppercase">AI Conversation Partner</span>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                {isAiSpeaking ? (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400/50 text-cyan-300 text-[10px] font-bold animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    Speaking...
                  </span>
                ) : isAiGenerating ? (
                  <span className="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-400/50 text-purple-300 text-[10px] font-bold flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin text-purple-400" />
                    Thinking...
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-750 text-slate-400 text-[10px] font-medium">
                    Listening to you
                  </span>
                )}
              </div>
            </div>

            {/* Avatar + Dynamic Waveform + Live Speech Bubble */}
            <div className="flex items-start gap-3">
              {/* Robot Avatar Profile */}
              <div className="flex flex-col items-center shrink-0">
                <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-[#091224] border border-cyan-400/50 p-1 shadow-[0_0_18px_rgba(34,211,238,0.35)] flex items-center justify-center">
                  <img
                    src="/assets/aistudio/image_0033036e.png"
                    alt="AI Partner"
                    className="w-14 h-14 sm:w-15 sm:h-15 object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-cyan-500 border border-slate-900 flex items-center justify-center text-[9px] text-slate-950 font-black">
                    AI
                  </div>
                </div>

                {/* Working Voice Waveform Bars */}
                <div className="flex items-center gap-1 h-3.5 mt-2 px-1.5 py-0.5 bg-[#060b14] rounded-md border border-cyan-900/40" title="AI Voice Equalizer">
                  {[0.4, 0.7, 1.0, 0.6, 0.9, 0.5, 0.8].map((m, i) => {
                    const h = isAiSpeaking ? Math.max(3, Math.min(12, Math.round((audioLevel / 100) * 12 * m + 3))) : 3;
                    return (
                      <span
                        key={i}
                        style={{ height: `${h}px` }}
                        className={`w-0.5 rounded-full transition-all duration-75 ${
                          isAiSpeaking ? 'bg-cyan-400 shadow-[0_0_4px_rgba(34,211,238,0.8)]' : 'bg-slate-700'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Spoken Speech Bubble with Progressive Reveal */}
              <div className="flex-1 min-w-0 bg-[#081120] border border-cyan-500/25 rounded-2xl rounded-tl-sm p-3 relative flex flex-col justify-between min-h-[90px] shadow-sm">
                <div className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed max-h-[100px] overflow-y-auto">
                  {displayedAiText || currentAiQuestionText || "Listening to your thoughts..."}
                </div>

                {/* Audio Controls Bar */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-cyan-950/60 text-[10px] text-slate-400">
                  <span className="font-mono text-cyan-400/80">Message {turnIndex}</span>

                  <div className="flex items-center gap-1.5">
                    {/* Interrupt AI Button in Bubble */}
                    {isAiSpeaking && (
                      <button
                        onClick={handleInterruptAi}
                        type="button"
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-[10px] transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Stop AI speech and speak now"
                      >
                        <Square className="w-2.5 h-2.5 fill-current" />
                        <span>Interrupt</span>
                      </button>
                    )}

                    {/* Replay */}
                    <button
                      onClick={() => speakAiText(currentAiFullTextRef.current || currentAiQuestionText)}
                      type="button"
                      className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all cursor-pointer"
                      title="Replay Spoken Question"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>

                    {/* TTS Mute */}
                    <button
                      onClick={() => setSpeechSynthesisEnabled(!speechSynthesisEnabled)}
                      type="button"
                      className={`p-1 rounded border transition-all cursor-pointer ${
                        speechSynthesisEnabled
                          ? 'bg-purple-950/60 border-purple-500/40 text-purple-300'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                      title={speechSynthesisEnabled ? "Mute AI Speech" : "Unmute AI Speech"}
                    >
                      {speechSynthesisEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card B: Media & Discussion Context Stage */}
          <div className="flex-1 min-h-0 flex flex-col bg-[#080d19] border border-slate-800/90 rounded-2xl p-3 overflow-hidden shadow-lg">
            
            {/* MODE 1: Everyday Chat Context */}
            {activeMode === 'everyday_conversation' && (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 shrink-0">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{currentScenario.title}</span>
                  </div>
                  <button
                    onClick={() => {
                      const next = (selectedScenarioIndex + 1) % EVERYDAY_SCENARIOS.length;
                      setSelectedScenarioIndex(next);
                      initModeSession('everyday_conversation');
                    }}
                    type="button"
                    className="flex items-center gap-1 text-[10px] font-semibold text-cyan-300 hover:text-cyan-200 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 transition-all cursor-pointer"
                    title="Switch scenario"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Next Scenario</span>
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto py-2 space-y-2">
                  <div className="bg-[#0b1324] border border-cyan-950 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Situation Context</div>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                      {currentScenario.situationContext}
                    </p>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1">Suggested Everyday Phrases</div>
                    <div className="space-y-1">
                      {currentScenario.suggestedPhrases.map((phrase, i) => (
                        <div key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 bg-[#0e1628]/80 p-1.5 rounded-lg border border-slate-800/60">
                          <Check className="w-3 h-3 text-cyan-400 shrink-0 mt-0.5" />
                          <span>"{phrase}"</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between shrink-0">
                  <span>Speak freely. AI will ask contextual follow-ups.</span>
                  <span className="text-cyan-400 font-semibold">{currentScenario.category}</span>
                </div>
              </div>
            )}

            {/* MODE 2: Movie Description Context */}
            {activeMode === 'movie_description' && (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 shrink-0">
                  <div className="flex items-center gap-2">
                    <Film className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Discussing Movie</span>
                  </div>
                  <button
                    onClick={() => {
                      const nextPair = (selectedMoviePairIndex + 1) % MOVIE_PAIRS.length;
                      setSelectedMoviePairIndex(nextPair);
                      setSelectedMovie(MOVIE_PAIRS[nextPair].movieA);
                      initModeSession('movie_description');
                    }}
                    type="button"
                    className="flex items-center gap-1 text-[10px] font-semibold text-purple-300 hover:text-purple-200 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30 transition-all cursor-pointer"
                    title="Switch to another curated movie pair"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Next Pair</span>
                  </button>
                </div>

                {/* Movie Switcher Pills */}
                <div className="grid grid-cols-2 gap-2 py-1.5 shrink-0">
                  {[currentMoviePair.movieA, currentMoviePair.movieB].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setSelectedMovie(m);
                        initModeSession('movie_description');
                      }}
                      type="button"
                      className={`px-2 py-1 rounded-lg text-left text-xs font-bold transition-all border flex items-center gap-1.5 ${
                        selectedMovie.id === m.id
                          ? 'bg-purple-950/90 border-purple-500 text-purple-200 shadow-sm'
                          : 'bg-[#101526] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Film className="w-3 h-3 shrink-0 text-purple-400" />
                      <span className="truncate">{m.title}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Movie Details */}
                <div className="flex-1 min-h-0 bg-[#090f1e] border border-slate-800/80 rounded-xl p-2.5 flex flex-col justify-between overflow-y-auto">
                  <div>
                    <div className="flex items-start gap-2.5">
                      <img
                        src={selectedMovie.posterUrl}
                        alt={selectedMovie.title}
                        className="w-14 h-20 object-cover rounded-lg border border-purple-500/40 shadow-md shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white">{selectedMovie.title} ({selectedMovie.year})</h4>
                        <div className="text-[10px] text-purple-300 font-medium">{selectedMovie.industry} • {selectedMovie.genre}</div>
                        <p className="text-[10px] text-slate-300 italic mt-0.5 line-clamp-2">"{selectedMovie.tagline}"</p>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
                      {selectedMovie.synopsisBrief}
                    </p>

                    <div className="mt-2">
                      <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Key Themes to Describe</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedMovie.keyThemes.map((theme, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[9px] text-slate-300">
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] text-slate-400">
                    Describe the plot, character motives, and your opinion.
                  </div>
                </div>
              </div>
            )}

            {/* MODE 3: Picture Description Context */}
            {activeMode === 'picture_description' && (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 shrink-0">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{currentPicture.title}</span>
                  </div>
                  <button
                    onClick={() => {
                      const nextPic = (selectedPictureIndex + 1) % PICTURE_ITEMS.length;
                      setSelectedPictureIndex(nextPic);
                      initModeSession('picture_description');
                    }}
                    type="button"
                    className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300 hover:text-emerald-200 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 transition-all cursor-pointer"
                    title="Shuffle to another image of Kerala life or everyday scenes"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Shuffle Picture</span>
                  </button>
                </div>

                {/* Framed Picture */}
                <div className="relative my-1.5 rounded-xl overflow-hidden border border-emerald-500/30 aspect-video shrink-0 shadow-md group">
                  <img
                    src={currentPicture.imageUrl}
                    alt={currentPicture.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between pointer-events-none">
                    <span className="text-[11px] font-bold text-white drop-shadow-md">{currentPicture.title}</span>
                    <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
                      {currentPicture.category}
                    </span>
                  </div>
                </div>

                {/* Picture Guidance */}
                <div className="flex-1 min-h-0 bg-[#090f1e] border border-slate-800/80 rounded-xl p-2 flex flex-col justify-between overflow-y-auto">
                  <div>
                    <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Observation Tips</div>
                    <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed">
                      {currentPicture.descriptionPrompt}
                    </p>

                    <div className="mt-1.5">
                      <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Useful Vocabulary</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {currentPicture.suggestedVocabulary.map((word, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[9px] text-slate-300">
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-1 pt-1 border-t border-slate-800 text-[10px] text-slate-400">
                    Describe what you see: people, objects, colors, and actions.
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* =====================================================================
            RIGHT COLUMN: CANDIDATE CONSOLE & LIVE DIALOGUE (7 Cols)
            ===================================================================== */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#080d19] border border-slate-800/90 rounded-2xl p-3 sm:p-3.5 overflow-hidden shadow-xl">
          
          {/* Header Row: Candidate Identity & Turn Indicator */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-bold text-xs text-white shadow-sm">
                S
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Candidate: {candidateName}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className="text-[10px] text-slate-400 font-mono">Live Conversational Feed</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#121a2e] border border-slate-700 text-slate-300">
                Message {turnIndex}
              </span>
            </div>
          </div>

          {/* Multi-Turn Conversation Scroll Area */}
          <div className="flex-1 min-h-[140px] overflow-y-auto space-y-2.5 py-2.5 pr-1.5 my-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col text-xs leading-relaxed max-w-[88%] ${
                  msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5">
                  <span className="font-semibold text-slate-300">
                    {msg.sender === 'user' ? candidateName : 'AI Conversation Partner'}
                  </span>
                  <span>•</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div
                  className={`p-3 rounded-2xl border ${
                    msg.sender === 'user'
                      ? 'bg-purple-950/70 border-purple-500/40 text-purple-100 rounded-tr-none shadow-sm'
                      : 'bg-[#0f172a] border-cyan-500/25 text-slate-200 rounded-tl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* User Spoken Answer & Response Console */}
          <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-[11px] uppercase tracking-wider">Your Spoken or Typed Response</span>
                {answerState === 'countdown' ? (
                  <span className="text-[10px] font-mono font-bold text-amber-300 flex items-center gap-1 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>Submitting in {countdownSecondsLeft}s</span>
                  </span>
                ) : answerState === 'listening' ? (
                  <span className="text-[10px] font-mono text-cyan-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span>Live Transcribing</span>
                  </span>
                ) : null}
              </div>

              <span className="font-mono text-[10px] text-slate-400">
                {liveAnswerText.trim() ? `${liveAnswerText.trim().split(/\s+/).length} words` : 'Speak into mic or type below'}
              </span>
            </div>

            {/* Auto-Expanding Answer Textarea (No character limit, auto-resizes, Enter to submit, Shift+Enter for newline) */}
            <textarea
              ref={textareaRef}
              rows={2}
              value={liveAnswerText}
              onChange={(e) => {
                answerRef.current = e.target.value;
                setLiveAnswerText(e.target.value);
                handleUserInputChange(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const txt = liveAnswerText.trim();
                  if (txt && !isSubmittingRef.current) {
                    submitUserAnswer(txt);
                  }
                }
              }}
              placeholder={`Start speaking or type your response in English... (Mic will automatically submit after a ${silenceThreshold}-second pause)`}
              className="w-full min-h-[56px] max-h-48 resize-none overflow-y-auto whitespace-pre-wrap bg-[#070b14] border border-slate-800 hover:border-slate-700 focus:border-cyan-500/60 rounded-xl p-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-sans leading-relaxed outline-none transition-all shadow-inner"
            />

            {/* Bottom Row Controls: Mic, Interrupt, Countdown Timer, Submit */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMicrophone}
                  type="button"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isListening
                      ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300 shadow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                  title={isListening ? "Pause Microphone" : "Resume Microphone"}
                >
                  {isListening ? <Mic className="w-3.5 h-3.5 text-cyan-400" /> : <MicOff className="w-3.5 h-3.5 text-slate-500" />}
                  <span>{isListening ? 'Mic On' : 'Mic Off'}</span>
                </button>

                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  {liveAnswerText.length} chars
                </span>
              </div>

              {/* Action Buttons: Interrupt AI (when speaking) OR Submit Answer with visible countdown */}
              <div className="flex items-center gap-2">
                {isAiSpeaking ? (
                  <button
                    onClick={handleInterruptAi}
                    type="button"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white shadow-rose-600/30 active:scale-95 animate-pulse"
                    title="Interrupt AI speaking and answer immediately"
                  >
                    <Square className="w-3 h-3 fill-current text-white" />
                    <span>Interrupt AI</span>
                  </button>
                ) : (
                  <>
                    {answerState === 'countdown' && (
                      <button
                        onClick={() => cancelCountdown('manual_cancel')}
                        type="button"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-750 text-amber-300 border border-amber-500/40 transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Pause countdown and continue speaking"
                      >
                        <Pause className="w-3 h-3 text-amber-400" />
                        <span>Continue Speaking</span>
                      </button>
                    )}

                    {/* Clear, visible countdown timer beside the Submit Answer button */}
                    {answerState === 'countdown' && (
                      <div
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold shadow-sm"
                        title={`Silence detected. Submitting in ${countdownSecondsLeft}s`}
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Submitting in {countdownSecondsLeft}s</span>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        const txt = liveAnswerText.trim();
                        if (txt.length > 0 && !isSubmittingRef.current) {
                          submitUserAnswer(txt);
                        }
                      }}
                      disabled={!liveAnswerText.trim() || isAiGenerating || answerState === 'submitting'}
                      type="button"
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                        liveAnswerText.trim().length > 0 && !isAiGenerating && answerState !== 'submitting'
                          ? 'bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-slate-950 font-black shadow-cyan-500/30 active:scale-95'
                          : 'bg-slate-850 text-slate-500 border border-slate-800 cursor-not-allowed opacity-60'
                      }`}
                      title="Submit your spoken or typed answer"
                    >
                      {answerState === 'submitting' || isAiGenerating ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-950" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Answer</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {/* 3. HONEST AI EVALUATION MODAL / DOSSIER */}

      {showEvaluationModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[#0b101e] border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-[#0d1322]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-purple-600 p-0.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full bg-[#0b101e] rounded-[10px] flex items-center justify-center">
                    <Award className="w-5 h-5 text-amber-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
                    <HireLensWordmark className="text-base sm:text-lg" />
                    <span className="text-slate-600 font-normal">|</span>
                    <span>English Communication Assessment</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                      Zero Sugar-Coating
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Learner: {candidateName} • Mode: {activeMode.replace('_', ' ').toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {scorecard && (
                  <button
                    onClick={handleExportPdf}
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-750 text-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                    title="Export assessment as PDF"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Download PDF</span>
                  </button>
                )}

                <button
                  onClick={() => setShowEvaluationModal(false)}
                  type="button"
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Modal Navigation Tabs */}
            {(() => {
              const hardErrorsList = scorecard?.hardGrammaticalErrors || (scorecard?.mistakes || []).filter(m => m.category === 'Hard Grammatical Error' || !m.category);
              const phrasingSugsList = scorecard?.naturalPhrasingSuggestions || [];
              const totalFeedbackCount = (scorecard?.hardGrammaticalErrors || scorecard?.naturalPhrasingSuggestions)
                ? (hardErrorsList.length + phrasingSugsList.length)
                : (scorecard?.mistakes?.length || 0);

              return (
                <div className="flex items-center gap-2 px-5 pt-3 border-b border-slate-800/80 bg-[#070b14] shrink-0 text-xs font-semibold">
                  <button
                    onClick={() => setEvaluationTab('overview')}
                    type="button"
                    className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer ${
                      evaluationTab === 'overview'
                        ? 'border-amber-400 text-amber-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Scorecard & Fluency Metrics
                  </button>
                  <button
                    onClick={() => setEvaluationTab('mistakes')}
                    type="button"
                    className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer ${
                      evaluationTab === 'mistakes'
                        ? 'border-rose-400 text-rose-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mistakes & Phrasing Suggestions ({totalFeedbackCount})
                  </button>
                  <button
                    onClick={() => setEvaluationTab('comparisons')}
                    type="button"
                    className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer ${
                      evaluationTab === 'comparisons'
                        ? 'border-cyan-400 text-cyan-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Side-by-Side Natural English
                  </button>
                  <button
                    onClick={() => setEvaluationTab('drills')}
                    type="button"
                    className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer ${
                      evaluationTab === 'drills'
                        ? 'border-purple-400 text-purple-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Targeted Actionable Drills
                  </button>
                  <button
                    onClick={() => setEvaluationTab('transcript')}
                    type="button"
                    className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                      evaluationTab === 'transcript'
                        ? 'border-cyan-400 text-cyan-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Conversation Transcript ({((scorecard?.conversationHistory && scorecard.conversationHistory.length > 0) ? scorecard.conversationHistory : evaluatedChatHistory).length})</span>
                  </button>
                </div>
              );
            })()}

            {/* Modal Body */}
            <div className="p-5 flex-1 min-h-0 overflow-y-auto space-y-4">
              {isEvaluating ? (
                <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                  <div className="text-sm font-bold text-white">Analyzing Spoken English Competence...</div>
                  <p className="text-xs text-slate-400 max-w-md">
                    Evaluating grammar accuracy, tense consistency, lexical density, and phrasing against realistic non-inflated language standards.
                  </p>
                </div>
              ) : scorecard ? (
                <>
                  {/* TAB 1: OVERVIEW & RADAR METRICS */}
                  {evaluationTab === 'overview' && (
                    <div className="space-y-4">
                      {/* Prominent Minimum Word Count Disclaimer Banner (<15 words) */}
                      {(scorecard.disclaimer || scorecard.sessionTooShort) && (
                        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 flex items-start gap-3 shadow-md">
                          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-sm font-bold text-amber-300">
                              {scorecard.disclaimer || "Session too short for comprehensive fluency analysis."}
                            </div>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                              Only {scorecard.wordsSpoken} words recorded across this session. A minimum of 15 words across multiple conversational turns is required to calculate granular percentage scores for Grammar, Vocabulary, and Fluency. Please speak a few more complete sentences to unlock a full evaluation.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Overall Score Banner */}
                      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-cyan-950/40 border border-slate-750 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex flex-col items-center justify-center text-center">
                            <span className="text-2xl font-black text-amber-300 font-mono leading-none">
                              {scorecard.overallScore === 'N/A' ? 'N/A' : `${scorecard.overallScore}%`}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-amber-400/80 mt-1">Overall</span>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white flex items-center gap-2">
                              <span>Proficiency Rating:</span>
                              <span className="text-amber-300 font-semibold">{scorecard.proficiencyLevel}</span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                              {scorecard.summary}
                            </p>
                          </div>
                        </div>

                        <div className="text-center sm:text-right shrink-0">
                          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Words Transcribed</div>
                          <div className="text-lg font-bold font-mono text-cyan-300">{scorecard.wordsSpoken} words</div>
                        </div>
                      </div>

                      {/* 6 Metric Sliders Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {[
                          { label: 'Grammar & Syntax', score: scorecard.grammarScore, color: 'bg-rose-500', note: scorecard.grammarScore === 'N/A' ? 'Insufficient sample (<15 words)' : 'Subject-verb, tenses, articles' },
                          { label: 'Vocabulary Richness', score: scorecard.vocabularyScore, color: 'bg-purple-500', note: scorecard.vocabularyScore === 'N/A' ? 'Insufficient sample (<15 words)' : 'Lexical diversity & precision' },
                          { label: 'Fluency & Flow', score: scorecard.fluencyScore, color: 'bg-cyan-500', note: scorecard.fluencyScore === 'N/A' ? 'Insufficient sample (<15 words)' : 'Pacing, pause control & rhythm' },
                          { label: 'Pronunciation / Articulation', score: scorecard.pronunciationScore, color: 'bg-emerald-500', note: 'N/A - Transcribed speech (acoustic waveform required)' },
                          { label: 'Sentence Structure', score: scorecard.sentenceStructureScore, color: 'bg-amber-500', note: scorecard.sentenceStructureScore === 'N/A' ? 'Insufficient sample (<15 words)' : 'Compound & complex clauses' },
                          { label: 'Clarity & Coherence', score: scorecard.clarityScore, color: 'bg-teal-500', note: scorecard.clarityScore === 'N/A' ? 'Insufficient sample (<15 words)' : 'Overall message intelligibility' },
                        ].map((m, i) => {
                          const isNA = m.score === 'N/A' || typeof m.score === 'string';
                          const numScore = isNA ? 0 : Number(m.score);
                          return (
                            <div key={i} className="bg-[#070b14] border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-sm">
                              <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                                <span>{m.label}</span>
                                <span className={`font-mono font-bold ${isNA ? 'text-amber-400/90 text-[11px]' : 'text-white'}`}>
                                  {isNA ? 'N/A' : `${m.score}%`}
                                </span>
                              </div>
                              <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden my-2">
                                <div className={`h-full ${isNA ? 'bg-slate-750' : m.color}`} style={{ width: `${isNA ? 0 : numScore}%` }} />
                              </div>
                              <div className="text-[10px] text-slate-400">{m.note}</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Strengths & Weaknesses 2-Column Box */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="bg-[#070b14] border border-emerald-900/40 rounded-xl p-3.5">
                          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Observed Strengths</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-300">
                            {scorecard.strengths.map((s, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-emerald-400 font-bold">•</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-[#070b14] border border-rose-900/40 rounded-xl p-3.5">
                          <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Specific Weaknesses (Honest Feedback)</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-300">
                            {scorecard.specificWeaknesses.map((w, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-rose-400 font-bold">•</span>
                                <span>{w}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* SECTION: CONVERSATION TRANSCRIPT (At the bottom of the Result screen) */}
                      {(() => {
                        const transcriptMessages = (scorecard.conversationHistory && scorecard.conversationHistory.length > 0)
                          ? scorecard.conversationHistory
                          : (evaluatedChatHistory.length > 0 ? evaluatedChatHistory : messagesRef.current);

                        return (
                          <div className="mt-4 p-4 rounded-xl bg-[#070b14] border border-cyan-900/50 shadow-lg space-y-3">
                            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                              <div className="flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-cyan-400" />
                                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                                  SECTION: CONVERSATION TRANSCRIPT
                                </h4>
                                <span className="text-[11px] text-slate-400 hidden sm:inline">
                                  — Full chronological record of AI prompts and learner responses
                                </span>
                              </div>
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                                {transcriptMessages.length} Turns
                              </span>
                            </div>

                            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                              {transcriptMessages.length === 0 ? (
                                <div className="text-xs text-slate-400 italic py-4 text-center">
                                  No conversation transcript recorded for this session.
                                </div>
                              ) : (
                                transcriptMessages.map((msg, idx) => {
                                  const isUser = msg.sender === 'user' || msg.sender === 'candidate';
                                  return (
                                    <div
                                      key={msg.id || idx}
                                      className={`p-3 rounded-xl border text-xs leading-relaxed ${
                                        isUser
                                          ? 'bg-[#0f1d33] border-cyan-800/60 ml-4 sm:ml-8'
                                          : 'bg-[#141226] border-purple-900/60 mr-4 sm:mr-8'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-800/60 text-[10px] font-mono">
                                        <span className={`font-bold flex items-center gap-1.5 ${isUser ? 'text-cyan-300' : 'text-purple-300'}`}>
                                          <span className={`w-1.5 h-1.5 rounded-full ${isUser ? 'bg-cyan-400' : 'bg-purple-400'}`} />
                                          {isUser ? `Learner (${candidateName})` : 'AI Conversation Partner'}
                                        </span>
                                        <span className="text-slate-500">
                                          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : `Turn ${idx + 1}`}
                                        </span>
                                      </div>
                                      <p className={`whitespace-pre-wrap select-text ${isUser ? 'text-slate-100 font-medium' : 'text-slate-200'}`}>
                                        "{msg.text}"
                                      </p>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* TAB 2: MISTAKES & LINE CORRECTIONS */}
                  {evaluationTab === 'mistakes' && (() => {
                    const hardErrorsList = scorecard.hardGrammaticalErrors || scorecard.mistakes.filter(m => m.category === 'Hard Grammatical Error' || !m.category);
                    const phrasingSugsList = scorecard.naturalPhrasingSuggestions || [];

                    return (
                      <div className="space-y-6">
                        <div className="text-xs text-slate-400">
                          Constructive linguistic feedback separated into strict syntax violations and natural colloquial phrasing suggestions:
                        </div>

                        {/* SECTION 1: HARD GRAMMATICAL ERRORS */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-rose-950/60">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-rose-400" />
                              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                                Hard Grammatical Errors
                              </h4>
                              <span className="text-[11px] text-slate-400 hidden sm:inline">
                                — Syntax, agreement, and structural violations
                              </span>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/30 font-mono">
                              {hardErrorsList.length} {hardErrorsList.length === 1 ? 'Error' : 'Errors'}
                            </span>
                          </div>

                          {hardErrorsList.length === 0 ? (
                            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/30 text-emerald-300 text-xs flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>No hard grammatical or structural errors detected. Excellent sentence mechanics!</span>
                            </div>
                          ) : (
                            hardErrorsList.map((m, idx) => (
                              <div key={idx} className="bg-[#070b14] border border-rose-950/50 rounded-xl p-3.5 space-y-2 shadow-sm">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-500/30">
                                    {m.errorType} Error
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-mono">Error #{idx + 1}</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                  <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-900/40 text-rose-200">
                                    <span className="text-[10px] font-bold text-rose-400 uppercase block mb-0.5">What was said:</span>
                                    <span>"{m.originalSnippet}"</span>
                                  </div>
                                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-900/40 text-emerald-200">
                                    <span className="text-[10px] font-bold text-emerald-400 uppercase block mb-0.5">Corrected Natural English:</span>
                                    <span>"{m.correctedSnippet}"</span>
                                  </div>
                                </div>

                                <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                                  <span className="font-semibold text-rose-300">Why this is incorrect: </span>
                                  <span>{m.explanation}</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        {/* SECTION 2: NATURAL PHRASING SUGGESTIONS */}
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between pb-2 border-b border-amber-950/60">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-amber-400" />
                              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                                Natural Phrasing Suggestions
                              </h4>
                              <span className="text-[11px] text-slate-400 hidden sm:inline">
                                — Grammatically understandable, but clunky or literal
                              </span>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 font-mono">
                              {phrasingSugsList.length} {phrasingSugsList.length === 1 ? 'Tip' : 'Tips'}
                            </span>
                          </div>

                          {phrasingSugsList.length === 0 ? (
                            <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-900/30 text-cyan-300 text-xs flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                              <span>No clunky or regional phrasing identified. Your word choices sound natural and fluent.</span>
                            </div>
                          ) : (
                            phrasingSugsList.map((sug, idx) => (
                              <div key={idx} className="bg-[#070b14] border border-amber-950/40 rounded-xl p-3.5 space-y-2 shadow-sm">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/30">
                                    Colloquial & Style Polish
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-mono">Suggestion #{idx + 1}</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                  <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-900/40 text-amber-200">
                                    <span className="text-[10px] font-bold text-amber-400 uppercase block mb-0.5">What was said:</span>
                                    <span>"{sug.originalSnippet}"</span>
                                  </div>
                                  <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-900/40 text-cyan-200">
                                    <span className="text-[10px] font-bold text-cyan-400 uppercase block mb-0.5">More Natural Native Phrasing:</span>
                                    <span>"{sug.improvedSnippet}"</span>
                                  </div>
                                </div>

                                <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                                  <span className="font-semibold text-cyan-300">Why this sounds more natural: </span>
                                  <span>{sug.reason}</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* TAB 3: SIDE-BY-SIDE TURN COMPARISONS */}
                  {evaluationTab === 'comparisons' && (
                    <div className="space-y-3">
                      <div className="text-xs text-slate-400">
                        Comparing your exact spoken responses with polished Natural English and fluent native benchmark responses:
                      </div>

                      {scorecard.turnComparisons.map((turn, idx) => (
                        <div key={idx} className="bg-[#070b14] border border-slate-800 rounded-xl p-3.5 space-y-2.5 shadow-sm">
                          <div className="text-xs font-bold text-cyan-300 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                            <span>Q{idx + 1}: {turn.question}</span>
                            <span className="text-[10px] font-mono text-slate-500">Turn {idx + 1}</span>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Your Original Answer:</span>
                              <p className="text-slate-200 leading-relaxed italic">"{turn.userAnswer}"</p>
                            </div>

                            <div className="p-2.5 rounded-lg bg-purple-950/30 border border-purple-900/40">
                              <span className="text-[10px] font-bold text-purple-400 uppercase block mb-1">Polished Natural English:</span>
                              <p className="text-purple-200 leading-relaxed">"{turn.correctedNaturalEnglish}"</p>
                            </div>

                            <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-900/40">
                              <span className="text-[10px] font-bold text-cyan-400 uppercase block mb-1">Model Fluent Speaker Benchmark:</span>
                              <p className="text-cyan-200 leading-relaxed">"{turn.modelFluentResponse}"</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 4: TARGETED ACTIONABLE DRILLS */}
                  {evaluationTab === 'drills' && (
                    <div className="space-y-3">
                      <div className="text-xs text-slate-400">
                        Custom exercises constructed specifically to eliminate the speech and grammar weaknesses observed in your session:
                      </div>

                      {scorecard.actionableExercises.map((drill, idx) => (
                        <div key={idx} className="bg-[#070b14] border border-purple-900/40 rounded-xl p-3.5 space-y-2 shadow-sm">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-purple-400" />
                              <span>{drill.title}</span>
                            </h4>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              {drill.category}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            {drill.description}
                          </p>

                          <div className="p-2 rounded bg-purple-950/40 border border-purple-800/40 text-xs text-purple-200">
                            <span className="font-bold text-purple-300 block text-[10px] uppercase mb-0.5">Sample Practice Prompt:</span>
                            <span>{drill.samplePractice}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 5: CONVERSATION TRANSCRIPT */}
                  {evaluationTab === 'transcript' && (() => {
                    const transcriptMessages = (scorecard.conversationHistory && scorecard.conversationHistory.length > 0)
                      ? scorecard.conversationHistory
                      : (evaluatedChatHistory.length > 0 ? evaluatedChatHistory : messagesRef.current);

                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-cyan-400" />
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                              SECTION: CONVERSATION TRANSCRIPT
                            </h4>
                            <span className="text-[11px] text-slate-400 hidden sm:inline">
                              — Chronological record of AI prompts and learner responses
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                            {transcriptMessages.length} Turns
                          </span>
                        </div>

                        <div className="space-y-3">
                          {transcriptMessages.length === 0 ? (
                            <div className="text-xs text-slate-400 italic py-6 text-center bg-[#070b14] border border-slate-800 rounded-xl">
                              No conversation transcript recorded for this session.
                            </div>
                          ) : (
                            transcriptMessages.map((msg, idx) => {
                              const isUser = msg.sender === 'user' || msg.sender === 'candidate';
                              return (
                                <div
                                  key={msg.id || idx}
                                  className={`p-3.5 rounded-xl border text-xs leading-relaxed shadow-sm ${
                                    isUser
                                      ? 'bg-[#0f1d33] border-cyan-800/60 ml-4 sm:ml-8'
                                      : 'bg-[#141226] border-purple-900/60 mr-4 sm:mr-8'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-800/60 text-[10px] font-mono">
                                    <span className={`font-bold flex items-center gap-1.5 ${isUser ? 'text-cyan-300' : 'text-purple-300'}`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${isUser ? 'bg-cyan-400' : 'bg-purple-400'}`} />
                                      {isUser ? `Learner (${candidateName})` : 'AI Conversation Partner'}
                                    </span>
                                    <span className="text-slate-500">
                                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : `Turn ${idx + 1}`}
                                    </span>
                                  </div>
                                  <p className={`whitespace-pre-wrap select-text leading-relaxed ${isUser ? 'text-slate-100 font-medium' : 'text-slate-200'}`}>
                                    "{msg.text}"
                                  </p>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs">
                  Click 'Finish & View Evaluation' to generate your comprehensive linguistic scorecard.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-slate-800 bg-[#0d1322] flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-400">
                HireLens — Linguistic Diagnostic &amp; Fluency Engine
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowEvaluationModal(false);
                    initModeSession(activeMode);
                  }}
                  type="button"
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  Practice Again
                </button>
                <button
                  onClick={onBackToHome}
                  type="button"
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Return to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
