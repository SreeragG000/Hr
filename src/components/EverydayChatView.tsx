import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  Globe,
  Mic,
  MicOff,
  Send,
  Loader2,
  Clock,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Square,
  RefreshCw,
  Lightbulb,
  Check,
  CheckCheck,
  Copy,
  ChevronDown,
  Subtitles as SubtitlesIcon,
  LogOut,
  Sparkles,
  X,
  Coffee,
  MapPin,
  Smile,
  ShoppingBag,
  Activity,
  Briefcase,
  Cpu,
  Plane,
  Luggage,
  Utensils,
  Train,
  Landmark,
  ShoppingCart,
  Home,
  Smartphone,
  Stethoscope,
  Users
} from 'lucide-react';
import {
  CommunicationMessage,
  CommunicationLanguage,
  AnswerSubmissionState
} from '../types';
import {
  EVERYDAY_SCENARIOS,
  EverydayScenario,
  SuggestedTopicItem,
  SuggestedTopicPhrase
} from '../data/communicationData';
import { HireLensIcon, HireLensWordmark } from './HireLensLogo';

interface EverydayChatViewProps {
  onBack: () => void;
  onEndSession: (history?: CommunicationMessage[]) => void;
  candidateName?: string;
  selectedLanguage?: CommunicationLanguage;
  onChangeLanguage?: (lang: CommunicationLanguage) => void;
}

// Dynamic scenario icon helper
function getScenarioIcon(id: string) {
  switch (id) {
    case 'immigration_customs':
      return <Plane className="w-5 h-5 text-purple-300" />;
    case 'lost_baggage':
      return <Luggage className="w-5 h-5 text-purple-300" />;
    case 'ordering_food_dietary':
      return <Utensils className="w-5 h-5 text-purple-300" />;
    case 'public_transport_navigation':
      return <Train className="w-5 h-5 text-purple-300" />;
    case 'opening_bank_account':
      return <Landmark className="w-5 h-5 text-purple-300" />;
    case 'supermarket_assistance':
      return <ShoppingCart className="w-5 h-5 text-purple-300" />;
    case 'renting_accommodation':
      return <Home className="w-5 h-5 text-purple-300" />;
    case 'mobile_sim_plan':
      return <Smartphone className="w-5 h-5 text-purple-300" />;
    case 'doctor_clinic_registration':
      return <Stethoscope className="w-5 h-5 text-purple-300" />;
    case 'first_day_introduction':
      return <Users className="w-5 h-5 text-purple-300" />;
    default:
      return <Coffee className="w-5 h-5 text-purple-300" />;
  }
}

// Asset path resolution helper (supports local filenames, /assets/ paths, and remote URLs)
function resolveAssetPath(path: string | undefined): string {
  if (!path) return '/assets/default-avatar.png';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/')) return path;
  return `/assets/${path}`;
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

// Sentence splitting helper for sequential TTS streaming and cold-start resilience
function splitIntoSentences(text: string): string[] {
  if (!text) return [];
  const rawSentences = text
    .replace(/([.!?]+)(\s+)/g, "$1|SENTENCE_BREAK|")
    .split("|SENTENCE_BREAK|")
    .map(s => s.trim())
    .filter(Boolean);

  if (rawSentences.length <= 1 && text.length > 120) {
    const words = text.split(/\s+/);
    const chunks: string[] = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).length > 80 && cur) {
        chunks.push(cur.trim());
        cur = w;
      } else {
        cur += (cur ? " " : "") + w;
      }
    }
    if (cur.trim()) chunks.push(cur.trim());
    return chunks;
  }

  return rawSentences.length > 0 ? rawSentences : [text.trim()];
}

export default function EverydayChatView({
  onBack,
  onEndSession,
  candidateName = "Sreerag G",
  selectedLanguage = "English",
  onChangeLanguage,
}: EverydayChatViewProps) {
  // Scenario state - randomly initialized on page load/mount
  const [scenarioIndex, setScenarioIndex] = useState<number>(() =>
    Math.floor(Math.random() * EVERYDAY_SCENARIOS.length)
  );
  const currentScenario = EVERYDAY_SCENARIOS[scenarioIndex] || EVERYDAY_SCENARIOS[0];
  const [showScenarioModal, setShowScenarioModal] = useState<boolean>(false);

  // Dynamic scenario avatar state & crossfade transition
  const [avatarLoaded, setAvatarLoaded] = useState<boolean>(true);
  useEffect(() => {
    setAvatarLoaded(false);
  }, [currentScenario.id]);

  // Conversation state
  const [messages, setMessages] = useState<CommunicationMessage[]>([]);
  const messagesRef = useRef<CommunicationMessage[]>([]);
  const [turnIndex, setTurnIndex] = useState<number>(1);
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const isAiGeneratingRef = useRef<boolean>(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Audio Speech Synthesis state
  const [speechSynthesisEnabled, setSpeechSynthesisEnabled] = useState<boolean>(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);
  const [displayedAiText, setDisplayedAiText] = useState<string>("");
  const currentAiFullTextRef = useRef<string>("");
  const progressiveRevealIntervalRef = useRef<any>(null);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);

  // High-Fidelity Audio & Realistic Mouth Animation state
  const activeAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeAudioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mouthAnimFrameRef = useRef<number | null>(null);
  const simulatedAnimIntervalRef = useRef<any>(null);
  const isTemporarilyMutedForAiRef = useRef<boolean>(false);
  const [mouthOpenness, setMouthOpenness] = useState<number>(0);
  const [mouthViseme, setMouthViseme] = useState<'resting' | 'open' | 'round'>('resting');

  // On-Device Piper WASM Web Worker state & Loading Progress
  const ttsWorkerRef = useRef<Worker | null>(null);
  const [ttsDownloadProgress, setTtsDownloadProgress] = useState<number>(0);
  const [ttsModelLoading, setTtsModelLoading] = useState<boolean>(true);
  const [ttsModelStatusText, setTtsModelStatusText] = useState<string>("Checking on-device neural voice cache...");
  const [ttsWorkerReady, setTtsWorkerReady] = useState<boolean>(false);
  const ttsWorkerReadyRef = useRef<boolean>(false);
  const ttsSessionIdRef = useRef<number>(0);

  // Raw PCM Audio Queue for Sequential Playback via native AudioContext
  const pcmQueueRef = useRef<{
    pcmData: Float32Array;
    sampleRate: number;
    sessionId: number;
    utteranceId: string;
    sentenceText: string;
  }[]>([]);
  const isPlayingPcmRef = useRef<boolean>(false);
  const pendingSentencesRef = useRef<number>(0);
  const accumulatedSpokenTextRef = useRef<string>("");

  // Audio activity animation
  const [audioLevel, setAudioLevel] = useState<number>(0);

  // Speech Recognition & Auto-Submit State
  // Absolute source of truth for candidate answer text (decoupled from render cycles)
  const answerRef = useRef<string>("");
  const [liveAnswerText, setLiveAnswerText] = useState<string>("");
  const liveAnswerTextRef = answerRef;
  const setAnswer = setLiveAnswerText;
  const [answerState, setAnswerState] = useState<AnswerSubmissionState>('idle');
  const answerStateRef = useRef<AnswerSubmissionState>('idle');
  const [silenceThreshold, setSilenceThreshold] = useState<number>(8); // Default 8s auto-submit timer
  const silenceThresholdRef = useRef<number>(8);
  const [showSilencePicker, setShowSilencePicker] = useState<boolean>(false);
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

  // Auto-Expanding Textarea Ref
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Suggested Topics Popup state
  const [activeTopicPopup, setActiveTopicPopup] = useState<SuggestedTopicItem | null>(null);

  // Copy Message Feedback state
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const handleCopyMessage = (msgId: string, text: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedMessageId(msgId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    }
  };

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
    let animFrame: number;
    const updateWave = () => {
      if (isAiSpeakingRef.current) {
        setAudioLevel(prev => {
          const delta = (Math.random() - 0.48) * 45;
          return Math.max(15, Math.min(95, prev + delta));
        });
      } else if (answerStateRef.current === 'listening') {
        setAudioLevel(prev => {
          const delta = (Math.random() - 0.48) * 35;
          return Math.max(10, Math.min(85, prev + delta));
        });
      } else {
        setAudioLevel(0);
      }
      animFrame = requestAnimationFrame(updateWave);
    };

    animFrame = requestAnimationFrame(updateWave);
    return () => cancelAnimationFrame(animFrame);
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isAiGenerating]);

  // Stop any ongoing audio playback and reset mouth/indicators
  const stopAnyPlayingAudio = useCallback(() => {
    // Increment session ID to cancel any pending on-device WASM sequential queue
    ttsSessionIdRef.current += 1;
    pcmQueueRef.current = [];
    isPlayingPcmRef.current = false;
    pendingSentencesRef.current = 0;

    if (ttsWorkerRef.current) {
      try {
        ttsWorkerRef.current.postMessage({ type: 'CANCEL', sessionId: ttsSessionIdRef.current });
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
    if (mouthAnimFrameRef.current) {
      cancelAnimationFrame(mouthAnimFrameRef.current);
      mouthAnimFrameRef.current = null;
    }
    if (simulatedAnimIntervalRef.current) {
      clearInterval(simulatedAnimIntervalRef.current);
      simulatedAnimIntervalRef.current = null;
    }
    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;
    isTemporarilyMutedForAiRef.current = false;
    setMouthOpenness(0);
    setMouthViseme('resting');
    setAudioLevel(0);
  }, []);

  // Web Audio Context & Analyser Node Singleton for realistic mouth and equalizer animation
  const getOrCreateAudioContext = useCallback(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!activeAudioContextRef.current || activeAudioContextRef.current.state === 'closed') {
      activeAudioContextRef.current = new AudioContextClass();
    }
    const audioCtx = activeAudioContextRef.current;
    if (!analyserRef.current) {
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.45;
      analyserRef.current = analyser;
    }
    return audioCtx;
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
        if (mouthAnimFrameRef.current) {
          cancelAnimationFrame(mouthAnimFrameRef.current);
          mouthAnimFrameRef.current = null;
        }
        setIsAiSpeaking(false);
        isAiSpeakingRef.current = false;
        isTemporarilyMutedForAiRef.current = false;
        setMouthOpenness(0);
        setMouthViseme('resting');
        setAudioLevel(0);
        setDisplayedAiText(currentAiFullTextRef.current);
        isPlayingPcmRef.current = false;

        if (progressiveRevealIntervalRef.current) {
          clearInterval(progressiveRevealIntervalRef.current);
          progressiveRevealIntervalRef.current = null;
        }

        // Auto-Toggle Logic: Automatically start microphone when AI's Piper TTS audio finishes playing
        startMicrophone();
        setAnswerState('listening');
        answerStateRef.current = 'listening';
      } else {
        isPlayingPcmRef.current = false;
      }
      return;
    }

    const chunk = pcmQueueRef.current.shift()!;
    if (chunk.sessionId !== ttsSessionIdRef.current) {
      playNextPcmChunk();
      return;
    }

    // Auto-Toggle Logic: Pause/stop microphone when AI begins speaking audio
    stopMicrophone();

    isPlayingPcmRef.current = true;
    const audioCtx = getOrCreateAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const audioBuffer = audioCtx.createBuffer(1, chunk.pcmData.length, chunk.sampleRate);
    audioBuffer.getChannelData(0).set(chunk.pcmData);

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(analyserRef.current!);
    analyserRef.current!.connect(audioCtx.destination);
    activeAudioSourceRef.current = source;

    setIsAiSpeaking(true);
    isAiSpeakingRef.current = true;
    isTemporarilyMutedForAiRef.current = true;

    // Subtitle word reveal synced with the duration of this specific audio chunk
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

    // Real-time audio analyser loop driving mouth opening & equalizer
    const dataArray = new Uint8Array(analyserRef.current!.frequencyBinCount);
    let visemeCycle = 0;

    const syncMouthWithAudio = () => {
      if (!isAiSpeakingRef.current || chunk.sessionId !== ttsSessionIdRef.current) {
        setMouthOpenness(0);
        setMouthViseme('resting');
        setAudioLevel(0);
        return;
      }

      analyserRef.current!.getByteFrequencyData(dataArray);

      // Vocal energy across primary speech formants
      let sum = 0;
      let count = 0;
      for (let i = 2; i < 24 && i < dataArray.length; i++) {
        sum += dataArray[i];
        count++;
      }
      const avg = count > 0 ? sum / count : 0;
      const rawEnergy = Math.max(0, avg - 14) / 95;
      const normalized = Math.min(1, Math.max(0, rawEnergy));

      setAudioLevel(Math.round(normalized * 100));
      setMouthOpenness(normalized);

      visemeCycle++;
      if (normalized > 0.40) {
        setMouthViseme(visemeCycle % 10 < 5 ? 'open' : 'round');
      } else if (normalized > 0.12) {
        setMouthViseme('round');
      } else {
        setMouthViseme('resting');
      }

      mouthAnimFrameRef.current = requestAnimationFrame(syncMouthWithAudio);
    };

    if (mouthAnimFrameRef.current) {
      cancelAnimationFrame(mouthAnimFrameRef.current);
    }
    mouthAnimFrameRef.current = requestAnimationFrame(syncMouthWithAudio);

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
    if (sessionId !== ttsSessionIdRef.current || !isAiSpeakingRef.current) return;

    pcmQueueRef.current.push({
      pcmData,
      sampleRate,
      sessionId,
      utteranceId,
      sentenceText: sentenceText || "",
    });

    if (!isPlayingPcmRef.current) {
      playNextPcmChunk();
    }
  }, [playNextPcmChunk]);

  // Master On-Device AI Speech Synthesizer using Web Worker & WebAssembly Piper Engine (Strictly Bypasses native Web Speech API)
  const speakAiText = useCallback((text: string) => {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();
    currentAiFullTextRef.current = cleanText;

    // Concurrency lock: stop prior audio and increment session ID
    stopAnyPlayingAudio();
    const sessionId = ++ttsSessionIdRef.current;
    accumulatedSpokenTextRef.current = "";
    setDisplayedAiText("");

    if (!speechSynthesisEnabled) {
      setDisplayedAiText(cleanText);
      return;
    }

    setIsAiSpeaking(true);
    isAiSpeakingRef.current = true;
    isTemporarilyMutedForAiRef.current = true;

    // Stop microphone automatically when AI starts speaking (Task 2)
    stopMicrophone();

    // Strictly on-device Piper WASM engine (Zero native SpeechSynthesis)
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
    isTemporarilyMutedForAiRef.current = false;
  }, [speechSynthesisEnabled, stopAnyPlayingAudio, stopMicrophone]);

  // Initialize the Dedicated Piper WASM Web Worker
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
          console.log(`[TTS Worker] On-Device Piper WASM voice engine ready: ${voiceId} at ${sampleRate}Hz`);

          // Task 1: Read Initial Greeting via Piper WASM as soon as model finishes initial load
          if (!hasSpokenInitialGreetingRef.current && messagesRef.current.length > 0 && messagesRef.current[0].sender === 'ai') {
            hasSpokenInitialGreetingRef.current = true;
            speakAiText(messagesRef.current[0].text);
          }
        } else if (type === 'AUDIO_CHUNK') {
          handleWorkerAudioChunk(pcmData, sampleRate, sessionId, utteranceId, text);
        } else if (type === 'ERROR') {
          console.warn('[TTS Worker Notice]:', message);
        }
      };

      worker.onerror = (err) => {
        console.warn('[TTS Worker onerror]:', err);
        setTtsModelLoading(false);
      };

      worker.postMessage({ type: 'INIT', voiceId: 'en_US-hfc_female-medium' });

      return () => {
        worker.terminate();
        ttsWorkerRef.current = null;
      };
    } catch (err) {
      console.warn('[TTS Worker setup failed]:', err);
      setTtsModelLoading(false);
    }
  }, [handleWorkerAudioChunk, speakAiText]);

  // Interrupt AI Speaking immediately
  const handleInterruptAi = useCallback(() => {
    stopAnyPlayingAudio();
    setDisplayedAiText(currentAiFullTextRef.current);
    startMicrophone();
    setAnswerState('listening');
    answerStateRef.current = 'listening';
  }, [startMicrophone, stopAnyPlayingAudio]);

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

  // Submit Answer to AI
  const submitUserAnswer = async (textToSubmit: string) => {
    const cleanAnswer = applyNameCorrection(textToSubmit.trim(), candidateName);
    if (!cleanAnswer || isSubmittingRef.current) return;

    // Automatically stop microphone during AI turn
    stopMicrophone();
    cancelCountdown('manual_cancel');
    isSubmittingRef.current = true;
    setAnswerState('submitting');
    answerStateRef.current = 'submitting';

    const userMsg: CommunicationMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: cleanAnswer,
      timestamp: Date.now(),
    };

    const updated = [...messagesRef.current, userMsg];
    messagesRef.current = updated;
    setMessages(updated);
    setLiveAnswerText("");
    liveAnswerTextRef.current = "";
    lastProcessedTextRef.current = "";

    setIsAiGenerating(true);
    isAiGeneratingRef.current = true;

    const abortController = new AbortController();
    const abortTimeout = setTimeout(() => {
      abortController.abort();
    }, 20000);

    try {
      const res = await fetch('/api/communication/chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({
          mode: 'everyday_conversation',
          conversationHistory: updated,
          userAnswer: cleanAnswer,
          turnIndex: turnIndex + 1,
          scenarioTitle: currentScenario.title,
          scenarioContext: currentScenario.situationContext,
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

      const lowerAns = cleanAnswer.toLowerCase();
      const isGoodbye = lowerAns.includes("bye") || lowerAns.includes("goodbye") || lowerAns.includes("leave") || lowerAns.includes("don't like to speak") || lowerAns.includes("stop talking");
      const defaultText = isGoodbye
        ? "I understand. Thank you for your time, and goodbye."
        : `Could you clarify what you mean regarding ${currentScenario.title}?`;

      const finalAiText = fullText.trim() || defaultText;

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
      console.warn("Everyday chat stream notice:", err.message);
      const lowerAns = cleanAnswer.toLowerCase();
      const isGoodbye = lowerAns.includes("bye") || lowerAns.includes("goodbye") || lowerAns.includes("leave") || lowerAns.includes("don't like to speak") || lowerAns.includes("stop talking");
      const fallbackAi = isGoodbye
        ? "I understand. Thank you for your time, and goodbye."
        : `I am sorry, could you clarify what you mean in this situation (${currentScenario.title})?`;
      const aiMsg: CommunicationMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: fallbackAi,
        timestamp: Date.now(),
      };
      const finalHistory = [...messagesRef.current, aiMsg];
      messagesRef.current = finalHistory;
      setMessages(finalHistory);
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
  };

  // Sync ref
  submitUserAnswerRef.current = submitUserAnswer;

  // Initialize Speech Recognition (Task 2)
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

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
      if (isAiGeneratingRef.current || isAiSpeakingRef.current || isTemporarilyMutedForAiRef.current) return;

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
      // Auto-restart if microphone is supposed to stay active and AI is not speaking/generating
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

  // Start scenario session
  const initScenario = useCallback((scIdx: number) => {
    setScenarioIndex(scIdx);
    setTurnIndex(1);
    setLiveAnswerText("");
    liveAnswerTextRef.current = "";
    lastProcessedTextRef.current = "";
    cancelCountdown('manual_cancel');

    const sc = EVERYDAY_SCENARIOS[scIdx] || EVERYDAY_SCENARIOS[0];
    const initialPrompt = sc.starterQuestion;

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
  }, [cancelCountdown, speakAiText]);

  // Task 1: Mount or scenario change watchdog to guarantee initial greeting is spoken
  useEffect(() => {
    if (ttsWorkerReady && !hasSpokenInitialGreetingRef.current && messages.length > 0 && messages[0].sender === 'ai') {
      hasSpokenInitialGreetingRef.current = true;
      speakAiText(messages[0].text);
    }
  }, [ttsWorkerReady, messages, speakAiText]);

  // Mount & cleanup - random scenario initialization
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * EVERYDAY_SCENARIOS.length);
    initScenario(randomIndex);
    return () => {
      stopAnyPlayingAudio();
      if (activeAudioContextRef.current && activeAudioContextRef.current.state !== 'closed') {
        try { activeAudioContextRef.current.close(); } catch {}
      }
    };
  }, [initScenario, stopAnyPlayingAudio]);

  // Update silence threshold
  const handleSelectSilence = (seconds: number) => {
    setSilenceThreshold(seconds);
    silenceThresholdRef.current = seconds;
    setShowSilencePicker(false);
    if (answerState === 'countdown') {
      cancelCountdown('manual_cancel');
    }
  };

  // Insert suggested phrase into response field
  const handleInsertPhrase = (phraseText: string, autoSend: boolean = false) => {
    const clean = applyNameCorrection(phraseText, candidateName);
    setLiveAnswerText(clean);
    liveAnswerTextRef.current = clean;
    lastProcessedTextRef.current = clean.trim();
    setActiveTopicPopup(null);

    if (autoSend) {
      setTimeout(() => {
        submitUserAnswer(clean);
      }, 100);
    }
  };

  // Topics for the current scenario (fallback to default 4 if none defined)
  const scenarioTopics: SuggestedTopicItem[] = currentScenario.suggestedTopics || [
    {
      id: 'ask_prices',
      label: 'Ask about prices',
      phrases: [
        { text: "How much is a large cappuccino with oat milk?", context: "Inquiring about specialty drink pricing" },
        { text: "Could you tell me if there is an extra charge for extra espresso shots?", context: "Clarifying add-on pricing" },
        { text: "What are your prices for the fresh bakery items?", context: "Asking about snack costs" }
      ]
    },
    {
      id: 'request_rec',
      label: 'Request a recommendation',
      phrases: [
        { text: "What would you recommend for someone who prefers a smooth, less bitter coffee?", context: "Asking barista for drink recommendations" },
        { text: "What is your most popular pastry here today?", context: "Looking for best-selling snacks" },
        { text: "If you had to pick between the cappuccino and the flat white, which do you suggest?", context: "Comparing beverage options" }
      ]
    },
    {
      id: 'talk_ingredients',
      label: 'Talk about ingredients',
      phrases: [
        { text: "Do you have dairy-free milk alternatives like oat or almond milk?", context: "Inquiring about vegan milk choices" },
        { text: "Does the blueberry muffin contain any nuts or gluten?", context: "Checking for dietary allergens" },
        { text: "Is this syrup sweetened naturally or made with artificial sweeteners?", context: "Asking about flavor syrup content" }
      ]
    },
    {
      id: 'make_togo',
      label: 'Make it to-go',
      phrases: [
        { text: "Could you please pack both drinks to-go in takeaway cups?", context: "Requesting takeaway packaging" },
        { text: "Can I get a cup carrier and a couple of napkins for the road?", context: "Asking for carrying accessories" },
        { text: "I'm in a bit of a rush, will the warm snack take more than five minutes?", context: "Inquiring about preparation time" }
      ]
    }
  ];

  return (
    <div className="h-screen max-h-[100dvh] w-full flex flex-col overflow-hidden select-none bg-[#030712] text-slate-100 font-sans">
      
      {/* =========================================================================
          1. TOP NAVIGATION BAR (Responsive Mobile-First Header)
          ========================================================================= */}
      <header className="flex items-center justify-between gap-2 px-3 sm:px-6 py-2 shrink-0 border-b border-slate-800/80 bg-[#060b17]/90 backdrop-blur-md">
        {/* Left: Back Button + Scenario Contact Identity (WhatsApp / Telegram Messenger style) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onBack}
            type="button"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#090e1c] hover:bg-slate-800/90 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            title="Back to Communication Modes"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden xs:inline">Back</span>
          </button>

          {/* Scenario Avatar & Identity */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-purple-500/50 shadow-sm shrink-0">
              <img
                src={resolveAssetPath(currentScenario.avatarIcon)}
                alt={currentScenario.title}
                onError={(e) => {
                  e.currentTarget.src = "/assets/default-avatar.png";
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm md:text-base font-bold text-white truncate max-w-[130px] xs:max-w-[200px] sm:max-w-xs md:max-w-md">
                {currentScenario.title}
              </h1>
              <p className="text-[10px] text-cyan-400 font-medium flex items-center gap-1 truncate">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isAiSpeaking ? 'bg-cyan-400 animate-ping' : isListening ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                }`} />
                <span className="truncate">
                  {isAiSpeaking ? 'AI Speaking...' : isAiGenerating ? 'Thinking...' : isListening ? 'Listening...' : 'Online'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Right: HireLens Brand + Change Scenario Button + End Session Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs shrink-0">
          <div className="hidden lg:flex items-center gap-1.5 pr-2 mr-1 border-r border-slate-800/80">
            <HireLensIcon className="w-5 h-5" />
            <HireLensWordmark className="text-sm" />
          </div>
          <button
            onClick={() => setShowScenarioModal(true)}
            type="button"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#130f2c] hover:bg-[#1a143d] border border-purple-500/40 text-purple-300 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
            title="Change Conversation Scenario"
          >
            <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Scenario</span>
          </button>

          <button
            onClick={() => onEndSession(messagesRef.current)}
            type="button"
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-xl bg-[#581524] hover:bg-[#6e1a2d] border border-rose-500/40 text-rose-100 font-bold text-xs transition-all shadow-md shadow-rose-950/40 cursor-pointer active:scale-95"
            title="Complete session and view evaluation scorecard"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-300" />
            <span className="hidden xs:inline">End Session</span>
            <span className="xs:hidden">End</span>
          </button>
        </div>
      </header>

      {/* Subtle Loading/Progress Bar for On-Device Piper WASM Model (Initial Load) */}
      {ttsModelLoading && (
        <div className="shrink-0 my-1 mx-2 sm:mx-6 px-3 py-1.5 rounded-xl bg-[#091224]/90 border border-cyan-500/30 backdrop-blur-md flex items-center justify-between gap-3 text-xs shadow-lg transition-all duration-300">
          <div className="flex items-center gap-2 text-cyan-300 font-medium truncate">
            <Cpu className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
            <span className="truncate">{ttsModelStatusText || `Loading On-Device Voice Engine: ${ttsDownloadProgress}%`}</span>
          </div>
          <div className="flex items-center gap-2 w-32 sm:w-48 shrink-0">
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
          2. MAIN STAGE: RESPONSIVE STACK (Chat-Only on Mobile, Split on Desktop)
          ========================================================================= */}
      <div className="flex-1 w-full min-h-0 flex flex-col md:flex-row h-full overflow-hidden p-0 md:p-4 gap-0 md:gap-4 max-w-[1600px] mx-auto">
        
        {/* ---------------------------------------------------------------------
            AVATAR SECTION (Completely Hidden on Mobile, Full Immersive Card on Desktop)
            --------------------------------------------------------------------- */}
        <div className={`hidden md:flex md:w-1/2 lg:w-2/5 shrink-0 rounded-2xl border bg-[#070b14] flex-col justify-between transition-all duration-500 md:p-0 md:h-full md:relative md:overflow-hidden ${
          isAiSpeaking
            ? 'border-cyan-500/50 shadow-[0_0_35px_rgba(6,182,212,0.22)]'
            : 'border-slate-800/80 shadow-2xl'
        }`}>
          
          {/* Avatar Image Wrapper */}
          <div className="relative shrink-0 mx-auto my-1 md:my-0 md:absolute md:inset-0 md:w-full md:h-full md:overflow-hidden md:bg-[#060a14] flex items-center justify-center">
            <div className={`relative rounded-full md:rounded-none md:w-full md:h-full ${
              isAiSpeaking ? 'ring-4 ring-cyan-400/50 shadow-[0_0_30px_rgba(6,182,212,0.45)] md:ring-0 md:shadow-none' : ''
            }`}>
              <img
                src={resolveAssetPath(currentScenario.mainImage)}
                alt={currentScenario.title}
                onLoad={() => setAvatarLoaded(true)}
                onError={(e) => {
                  e.currentTarget.src = "/assets/default-avatar.png";
                  setAvatarLoaded(true);
                }}
                className={`w-32 h-32 sm:w-40 sm:h-40 md:w-full md:h-full rounded-full md:rounded-none object-cover object-top border-2 border-indigo-500/50 md:border-none shadow-lg shadow-indigo-500/25 md:shadow-none mx-auto transition-all duration-500 ease-in-out ${
                  avatarLoaded ? 'opacity-100' : 'opacity-0'
                } ${
                  isAiSpeaking
                    ? 'scale-[1.03] md:scale-[1.018] brightness-[1.04]'
                    : 'scale-100 brightness-100'
                }`}
              />
            </div>

            {/* Desktop Subtle natural vignette/glow */}
            <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#060a14]/90 via-transparent to-transparent pointer-events-none" />

            {/* Desktop Speaking Ambient Aura */}
            {isAiSpeaking && (
              <div className="hidden md:block absolute inset-0 bg-gradient-to-b from-cyan-500/[0.04] via-transparent to-cyan-500/[0.06] pointer-events-none transition-opacity duration-500" />
            )}
          </div>

          {/* Live Status Badge: Centered below circle on mobile, top-left pill on desktop */}
          <div className="relative z-10 my-1.5 md:my-0 md:absolute md:top-3.5 md:left-3.5 md:z-10">
            <div className="inline-flex items-center gap-1.5 sm:gap-2.5 px-3 py-1 sm:py-1.5 rounded-full bg-[#071120]/90 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.25)] backdrop-blur-md">
              <span className={`w-2 h-2 rounded-full ${
                isAiSpeaking
                  ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)] animate-ping'
                  : answerState === 'listening'
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-cyan-400/70'
              }`} />
              <span className="text-[11px] sm:text-xs font-bold text-white tracking-wide">
                {isAiSpeaking ? 'AI Speaking...' : isAiGenerating ? 'AI Thinking...' : 'AI Listening...'}
              </span>

              {/* Dynamic Equalizer Waveform Bars */}
              <div className="flex items-center gap-0.5 h-3 px-0.5" title="Voice activity">
                {[0.4, 0.8, 1.0, 0.6, 0.9, 0.5, 0.7].map((m, i) => {
                  const h = isAiSpeaking
                    ? Math.max(3, Math.min(12, Math.round((audioLevel / 100) * 12 * m + 3)))
                    : 3;
                  return (
                    <span
                      key={i}
                      style={{ height: `${h}px` }}
                      className={`w-0.5 rounded-full transition-all duration-75 ${
                        isAiSpeaking ? 'bg-cyan-400 shadow-[0_0_4px_rgba(34,211,238,0.8)]' : 'bg-slate-600'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subtitles (Clean Centered Pill) */}
          {showSubtitles && (displayedAiText || currentAiFullTextRef.current) && (
            <div className="relative z-10 w-full max-w-sm sm:max-w-md my-1 md:my-0 md:absolute md:bottom-24 md:inset-x-0 md:mx-auto px-2 transition-all duration-200">
              <div className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#081224]/95 border border-cyan-500/40 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
                <p className="text-[11px] sm:text-xs md:text-sm font-medium text-cyan-100 leading-snug sm:leading-relaxed text-center select-text line-clamp-2 md:line-clamp-3">
                  "{displayedAiText || currentAiFullTextRef.current}"
                </p>
              </div>
            </div>
          )}

          {/* Controls Cluster: in bottom dock on desktop */}
          <div className="relative z-10 mt-1 md:mt-auto md:w-full md:px-4 md:pb-3.5 md:pt-8 flex flex-col items-center md:bg-gradient-to-t md:from-[#060a14]/98 md:via-[#060a14]/85 md:to-transparent">
            {/* Control Cluster: [ Replay | Mic On (large) | Subtitles ] */}
            <div className="flex items-center justify-center gap-2.5 sm:gap-3 px-3 py-1.5 rounded-full bg-[#0a1224]/90 border border-slate-700/80 backdrop-blur-md shadow-2xl">
              
              {/* 1. Replay Button */}
              <button
                onClick={() => {
                  handleInterruptAi();
                  setTimeout(() => {
                    speakAiText(currentAiFullTextRef.current || currentScenario.starterQuestion);
                  }, 50);
                }}
                type="button"
                className="flex flex-col items-center justify-center w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#0f192f] hover:bg-[#16223e] border border-slate-700/80 text-slate-300 hover:text-white transition-all cursor-pointer group active:scale-95"
                title="Replay Spoken Question"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 group-hover:text-cyan-300 transition-colors" />
                <span className="text-[8px] sm:text-[9px] font-semibold text-slate-400">Replay</span>
              </button>

              {/* 2. Large Glowing Mic Toggle Button */}
              <button
                onClick={toggleMicrophone}
                type="button"
                className={`relative flex flex-col items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full transition-all cursor-pointer active:scale-95 ${
                  isListening
                    ? 'bg-gradient-to-tr from-cyan-600 via-sky-500 to-cyan-400 text-slate-950 border-2 border-cyan-300 shadow-[0_0_30px_rgba(6,182,212,0.7)]'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
                title={isListening ? "Mute Microphone" : "Turn Microphone On"}
              >
                {isListening ? (
                  <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 stroke-[2.4]" />
                ) : (
                  <MicOff className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                )}
                <span className={`text-[8px] sm:text-[10px] font-black mt-0.5 tracking-tight ${isListening ? 'text-slate-950' : 'text-slate-400'}`}>
                  {isListening ? 'Mic On' : 'Mic Off'}
                </span>
              </button>

              {/* 3. Subtitles Button */}
              <button
                onClick={() => setShowSubtitles(!showSubtitles)}
                type="button"
                className={`flex flex-col items-center justify-center w-8 h-8 sm:w-11 sm:h-11 rounded-full border transition-all cursor-pointer group active:scale-95 ${
                  showSubtitles
                    ? 'bg-[#141b36] border-purple-500/50 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                    : 'bg-[#0f192f] border-slate-700/80 text-slate-400'
                }`}
                title={showSubtitles ? "Hide Subtitles" : "Show Subtitles"}
              >
                <SubtitlesIcon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${showSubtitles ? 'text-purple-300' : 'text-slate-400'}`} />
                <span className="text-[8px] sm:text-[9px] font-semibold text-slate-400">Subtitles</span>
              </button>

            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------------
            CHAT SECTION (Full-Screen Native Messenger on Mobile, Split on Desktop)
            --------------------------------------------------------------------- */}
        <div className="flex-1 h-full w-full overflow-hidden flex flex-col bg-[#080d1a] border-0 md:border md:border-slate-800/90 rounded-none md:rounded-2xl shadow-none md:shadow-2xl relative min-h-0">
          
          {/* Top Scenario Card: Hidden on mobile (info moved to header), visible on desktop */}
          <div className="hidden md:block p-2 sm:p-2.5 border-b border-slate-800/90 shrink-0 bg-[#070c17]">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-[#121626] border border-slate-700/80 text-[10px] sm:text-[11px] font-mono font-medium text-slate-300">
                Message {turnIndex}
              </span>

              <button
                onClick={() => setShowScenarioModal(true)}
                type="button"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl bg-[#130f2c] hover:bg-[#1a143d] border border-purple-500/40 text-purple-300 hover:text-purple-200 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <RefreshCw className="w-3 h-3 text-purple-400" />
                <span>Change Scenario</span>
              </button>
            </div>

            {/* Scenario Header with Glowing Icon */}
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1b1238] border border-purple-500/50 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.3)] shrink-0 overflow-hidden">
                {currentScenario.avatarIcon ? (
                  <img
                    src={resolveAssetPath(currentScenario.avatarIcon)}
                    alt={currentScenario.title}
                    onError={(e) => {
                      e.currentTarget.src = "/assets/default-avatar.png";
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getScenarioIcon(currentScenario.id)
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs sm:text-sm md:text-base font-black text-white leading-tight truncate">
                  {currentScenario.title}
                </h2>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 leading-snug line-clamp-1">
                  {currentScenario.situationContext || "Let's start with a simple and practical situation."}
                </p>
              </div>
            </div>
          </div>

          {/* Conversation Thread (Scrollable, responsive sizing) */}
          <div
            ref={chatScrollRef}
            className="flex-1 min-h-0 overflow-y-auto space-y-2 sm:space-y-3 p-2.5 sm:p-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2 sm:gap-2.5 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {/* AI Tutor Avatar */}
                {msg.sender === 'ai' && (
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-purple-400/50 shadow-sm shrink-0 mt-0.5">
                    <img
                      src={resolveAssetPath(currentScenario.avatarIcon)}
                      alt={currentScenario.title}
                      onError={(e) => {
                        e.currentTarget.src = "/assets/default-avatar.png";
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Message Bubble + Timestamp */}
                <div className={`flex flex-col max-w-[85%] sm:max-w-[82%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`relative p-2.5 sm:p-3 rounded-2xl text-xs sm:text-sm md:text-base leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#15233d] border border-cyan-800/60 text-slate-100 rounded-tr-sm shadow-md'
                        : 'bg-[#141b2f] border border-slate-700/60 text-slate-100 rounded-tl-sm shadow-md'
                    }`}
                  >
                    {/* Speak Button & Copy Button for AI message */}
                    {msg.sender === 'ai' && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 text-slate-400">
                        <button
                          onClick={() => speakAiText(msg.text)}
                          type="button"
                          className="hover:text-cyan-300 transition-colors p-1 rounded cursor-pointer"
                          title="Replay this response aloud"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          type="button"
                          className="hover:text-cyan-300 transition-colors p-1 rounded cursor-pointer"
                          title="Copy text"
                        >
                          {copiedMessageId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-slate-200" />
                          )}
                        </button>
                      </div>
                    )}

                    <div className={msg.sender === 'ai' ? 'pr-12' : ''}>
                      {msg.text}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-slate-400 font-mono mt-1 px-1">
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {msg.sender === 'user' && (
                      <CheckCheck className="w-3.5 h-3.5 text-cyan-400 inline" />
                    )}
                  </div>
                </div>

                {/* User Avatar Circle */}
                {msg.sender === 'user' && (
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 border border-blue-400/50 flex items-center justify-center font-bold text-[10px] sm:text-xs text-white shadow-sm shrink-0 mt-0.5">
                    {candidateName.charAt(0) || 'S'}
                  </div>
                )}
              </div>
            ))}

            {/* AI Typing Indicator */}
            {isAiGenerating && (
              <div className="flex items-start gap-2 sm:gap-2.5">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-purple-400/50 shadow-sm shrink-0 mt-0.5">
                  <img
                    src={resolveAssetPath(currentScenario.avatarIcon)}
                    alt={currentScenario.title}
                    onError={(e) => {
                      e.currentTarget.src = "/assets/default-avatar.png";
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 sm:p-2.5 rounded-2xl rounded-tl-sm bg-[#1c1438] border border-purple-900/60 flex items-center gap-1.5 shadow-md">
                  <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggested Topics Strip (Horizontal scroll on mobile, wrap on desktop) */}
          <div className="shrink-0 px-2 sm:px-3 py-1.5 border-t border-slate-800/70 bg-[#060b17]/90 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span className="hidden xs:inline">Ideas:</span>
            </span>
            {scenarioTopics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => setActiveTopicPopup(topic)}
                type="button"
                className="shrink-0 flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#0e172e] hover:bg-[#142142] border border-purple-900/40 hover:border-cyan-500/50 text-[10px] sm:text-xs text-slate-200 transition-all cursor-pointer whitespace-nowrap active:scale-95"
              >
                <span className="truncate">{topic.label}</span>
              </button>
            ))}
          </div>

          {/* Sticky Bottom Input Box & Mic Controls */}
          <div className="sticky bottom-0 z-10 shrink-0 p-2 sm:p-3 bg-[#080d1a]/95 backdrop-blur-md border-t border-slate-800/80 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-3 flex flex-col gap-1.5 sm:gap-2">
            
            {/* Glowing Gradient Input Card */}
            <div className="relative rounded-2xl p-0.5 sm:p-1 bg-gradient-to-r from-cyan-500/30 via-purple-500/20 to-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.15)] focus-within:shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all">
              <div className="flex items-end gap-1.5 sm:gap-2.5 bg-[#070e1c] rounded-[14px] p-1.5 sm:p-2.5">
                
                {/* Audio Wave Indicator Icon */}
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0d1e38] border border-cyan-400/40 flex items-center justify-center shadow-inner shrink-0 mb-0.5">
                  <div className="flex items-center gap-0.5 h-3">
                    {[0.5, 1.0, 0.7, 0.4].map((m, i) => (
                      <span
                        key={i}
                        className={`w-0.5 rounded-full transition-all duration-75 ${
                          answerState === 'listening' || isListening ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'
                        }`}
                        style={{ height: `${answerState === 'listening' ? Math.round(m * 12) : 3}px` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Auto-Expanding Response Textarea */}
                <textarea
                  ref={textareaRef}
                  rows={1}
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
                  placeholder="Speak naturally or type your response here..."
                  className="flex-1 resize-none overflow-y-auto whitespace-pre-wrap w-full bg-transparent text-xs sm:text-sm md:text-base text-slate-100 placeholder:text-slate-500 font-sans outline-none min-h-[26px] sm:min-h-[28px] max-h-32 sm:max-h-48 leading-relaxed py-0.5 sm:py-1"
                />

                {/* Dynamic Send / Mic Action Button (WhatsApp Style) */}
                {liveAnswerText.trim() ? (
                  <button
                    onClick={() => {
                      const txt = liveAnswerText.trim();
                      if (txt && !isSubmittingRef.current) {
                        submitUserAnswer(txt);
                      }
                    }}
                    disabled={isAiGenerating || answerState === 'submitting'}
                    type="button"
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center bg-gradient-to-tr from-cyan-500 to-sky-400 hover:from-cyan-400 hover:to-sky-300 text-slate-950 shadow-md shadow-cyan-500/30 active:scale-95 transition-all cursor-pointer shrink-0 mb-0.5"
                    title="Send Answer (Enter)"
                  >
                    <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                  </button>
                ) : (
                  <button
                    onClick={toggleMicrophone}
                    type="button"
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 mb-0.5 ${
                      isListening
                        ? 'bg-gradient-to-tr from-cyan-500 to-sky-400 text-slate-950 shadow-md shadow-cyan-500/40 ring-1 ring-cyan-300'
                        : 'bg-[#101728] hover:bg-[#162138] text-slate-400 border border-slate-800'
                    }`}
                    title={isListening ? "Microphone active (click to mute)" : "Turn on Microphone"}
                  >
                    {isListening ? (
                      <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-950 stroke-[2.4]" />
                    ) : (
                      <MicOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Sub-Input Controls: Mic Icon, Configurable Auto-submit timer, Mobile Replay, and Enter-to-send hint */}
            <div className="flex items-center justify-between text-xs px-1">
              
              {/* Left: Mic Button & Configurable Auto-submit in 5s Pill */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={toggleMicrophone}
                  type="button"
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    isListening
                      ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300 shadow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                  title={isListening ? "Microphone active (click to mute)" : "Microphone muted (click to unmute)"}
                >
                  <Mic className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>

                {/* Mobile Quick Replay Question Button */}
                <button
                  onClick={() => {
                    handleInterruptAi();
                    setTimeout(() => {
                      speakAiText(currentAiFullTextRef.current || currentScenario.starterQuestion);
                    }, 50);
                  }}
                  type="button"
                  className="flex md:hidden items-center gap-1 px-2 py-0.5 rounded-xl text-[10px] font-semibold bg-[#0d1424] hover:bg-[#152038] border border-slate-700/80 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer active:scale-95"
                  title="Replay Spoken Question"
                >
                  <RotateCcw className="w-2.5 h-2.5 text-cyan-400" />
                  <span>Replay</span>
                </button>

                {/* Configurable Silence Countdown Pill */}
                <div className="relative">
                  <button
                    onClick={() => setShowSilencePicker(!showSilencePicker)}
                    type="button"
                    className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-xl text-[10px] sm:text-xs font-semibold border transition-all cursor-pointer ${
                      answerState === 'countdown'
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-sm animate-pulse'
                        : 'bg-[#0d1424] border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                    title="Click to configure auto-submit silence countdown"
                  >
                    <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-cyan-400" />
                    <span>
                      {answerState === 'countdown'
                        ? `Submitting in ${countdownSecondsLeft}s`
                        : `Auto-submit in ${silenceThreshold}s`}
                    </span>
                    <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
                  </button>

                  {/* Silence Threshold Selector Dropdown */}
                  {showSilencePicker && (
                    <div className="absolute bottom-8 left-0 z-30 w-36 bg-[#0a1120] border border-slate-750 rounded-xl p-1.5 shadow-2xl space-y-1">
                      <div className="text-[10px] text-slate-400 px-2 py-0.5 font-bold uppercase tracking-wider">
                        Silence Delay
                      </div>
                      {[3, 5, 8].map((sec) => (
                        <button
                          key={sec}
                          onClick={() => handleSelectSilence(sec)}
                          type="button"
                          className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                            silenceThreshold === sec
                              ? 'bg-cyan-950/80 text-cyan-300 font-bold border border-cyan-500/30'
                              : 'text-slate-300 hover:bg-slate-800/80'
                          }`}
                        >
                          <span>{sec} seconds</span>
                          {silenceThreshold === sec && <Check className="w-3 h-3 text-cyan-400" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Continue Speaking Pause Button */}
                {answerState === 'countdown' && (
                  <button
                    onClick={() => cancelCountdown('manual_cancel')}
                    type="button"
                    className="flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl text-[10px] sm:text-xs font-semibold bg-slate-800/90 hover:bg-slate-750 text-amber-300 border border-amber-500/40 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Pause timer and keep speaking"
                  >
                    <Pause className="w-2.5 h-2.5 text-amber-400" />
                    <span>Continue Speaking</span>
                  </button>
                )}
              </div>

              {/* Right: Enter to send indicator (hidden on small mobile) */}
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                <Globe className="w-3 h-3 text-slate-500" />
                <span>Press Enter to send</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* =========================================================================
          4. SUGGESTED TOPIC POPUP MODAL (Phrase suggestions & insert button)
          ========================================================================= */}
      {activeTopicPopup && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0a1122] border border-cyan-500/40 rounded-2xl p-5 shadow-2xl relative">
            <button
              onClick={() => setActiveTopicPopup(null)}
              type="button"
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-purple-950/80 border border-purple-500/40 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-purple-300" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">{activeTopicPopup.label}</h3>
                <p className="text-xs text-slate-400">Click any example to insert it into your response</p>
              </div>
            </div>

            <div className="py-3 space-y-2.5 max-h-[300px] overflow-y-auto">
              {activeTopicPopup.phrases.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#0e172e] border border-slate-850 hover:border-cyan-500/40 rounded-xl p-3 transition-all"
                >
                  <p className="text-xs sm:text-sm font-semibold text-cyan-200">"{item.text}"</p>
                  <p className="text-[11px] text-slate-400 mt-1">{item.context}</p>

                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/80">
                    <button
                      onClick={() => handleInsertPhrase(item.text, false)}
                      type="button"
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                    >
                      <span>Insert into Response</span>
                    </button>

                    <button
                      onClick={() => handleInsertPhrase(item.text, true)}
                      type="button"
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                    >
                      <span>Insert & Send</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setActiveTopicPopup(null)}
                type="button"
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. SCENARIO SWITCHER MODAL
          ========================================================================= */}
      {showScenarioModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-3xl bg-[#0a1122] border border-purple-500/40 rounded-2xl p-4 sm:p-6 shadow-2xl relative max-h-[92vh] flex flex-col">
            <button
              onClick={() => setShowScenarioModal(false)}
              type="button"
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-purple-950/80 border border-purple-500/40 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-purple-300" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Select Conversation Scenario</h3>
                <p className="text-xs text-slate-400">10 practical real-life scenarios for expats, students, and professionals</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 overflow-y-auto max-h-[62vh] pr-1">
              {EVERYDAY_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    initScenario(idx);
                    setShowScenarioModal(false);
                  }}
                  type="button"
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer group flex flex-col justify-between ${
                    scenarioIndex === idx
                      ? 'bg-[#150f2f] border-purple-500 text-white shadow-lg shadow-purple-500/20 ring-1 ring-purple-500'
                      : 'bg-[#0f172a]/90 border-slate-800 hover:border-purple-500/50 hover:bg-[#121c35] text-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#1a1236] border border-purple-500/40 flex items-center justify-center shrink-0 overflow-hidden">
                          {sc.avatarIcon ? (
                            <img
                              src={resolveAssetPath(sc.avatarIcon)}
                              alt={sc.title}
                              onError={(e) => {
                                e.currentTarget.src = "/assets/default-avatar.png";
                              }}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getScenarioIcon(sc.id)
                          )}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-cyan-300 border border-slate-800">
                          {sc.category}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 font-semibold">#{idx + 1}</span>
                    </div>
                    <h4 className="text-xs font-bold text-white mt-2 group-hover:text-purple-200 transition-colors">
                      {sc.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {sc.situationContext}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-500">
                10 Expat & Everyday Scenarios Available
              </span>
              <button
                onClick={() => setShowScenarioModal(false)}
                type="button"
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
