import { useState, useEffect, useRef, useCallback } from 'react';

export function useVoiceInterview(role, company) {
  const [isReady, setIsReady] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [error, setError] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);

  const recognitionRef = useRef(null);
  const historyRef = useRef([]);
  const audioRef = useRef(null);        // tracks active Inworld TTS audio element
  const hasStartedRef = useRef(false);  // prevents double-init in React StrictMode
  // Refs so that async callbacks (onend) always get the latest values
  const transcriptRef = useRef('');
  const isListeningRef = useRef(false);
  const isProcessingRef = useRef(false);

  // ── Browser TTS fallback ─────────────────────────────────────────────────
  const speakFallback = useCallback((text, onDone) => {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.95;
    utt.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.startsWith('en') && (
      v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Neural')
    ));
    if (preferred) utt.voice = preferred;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => { setIsSpeaking(false); onDone?.(); };
    utt.onerror = () => { setIsSpeaking(false); onDone?.(); };
    window.speechSynthesis.speak(utt);
  }, []);

  // ── ElevenLabs TTS via backend (falls back to browser on failure) ────────
  const speak = useCallback(async (text, onDone) => {
    // Always stop whatever is currently playing before starting new audio
    window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setIsSpeaking(true);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) throw new Error(`TTS API ${res.status}`);

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        URL.revokeObjectURL(url);
        audioRef.current = null;
        setIsSpeaking(false);
        onDone?.();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        audioRef.current = null;
        console.warn('[TTS] Playback error, falling back to browser TTS');
        speakFallback(text, onDone);
      };

      await audio.play();

    } catch (err) {
      console.warn('[TTS] Inworld unavailable, using browser TTS:', err.message);
      speakFallback(text, onDone);
    }
  }, [speakFallback]);

  // ── Fetch question from Groq ──────────────────────────────────────────────
  const fetchQuestion = useCallback(async (history) => {
    const clean = history.map(({ role, content }) => ({ role, content }));
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, company, conversationHistory: clean }),
    });
    if (!res.ok) throw new Error('Failed to fetch question');
    return res.json();
  }, [role, company]);

  // ── Fetch feedback from Groq ──────────────────────────────────────────────
  const fetchFeedback = useCallback(async (question, answer) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, company, question, answer }),
      });
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  }, [role, company]);

  // ── Submit answer and get next question ───────────────────────────────────
  const submitAnswer = useCallback(async (answerText) => {
    if (!answerText.trim() || isProcessingRef.current) return;

    isProcessingRef.current = true;
    setIsProcessing(true);
    setError(null);
    setLastFeedback(null);

    // Capture the question that was just asked (before history updates)
    const questionAsked = historyRef.current.at(-1)?.content || '';

    const newHistory = [...historyRef.current, { role: 'user', content: answerText }];
    historyRef.current = newHistory;
    setTranscript('');
    transcriptRef.current = '';

    try {
      // Fetch next question AND feedback concurrently
      const [data, feedbackData] = await Promise.all([
        fetchQuestion(newHistory),
        questionAsked ? fetchFeedback(questionAsked, answerText) : Promise.resolve(null),
      ]);

      const full = [...newHistory, { role: 'assistant', content: data.question }];
      historyRef.current = full;
      setCurrentQuestion(data.question);
      setQuestionCount(prev => prev + 1);
      if (feedbackData) setLastFeedback(feedbackData);
      speak(data.question);
    } catch (e) {
      setError('Failed to get next question. Check that the backend is running.');
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  }, [fetchQuestion, fetchFeedback, speak]);

  // ── Start the interview ───────────────────────────────────────────────────
  const startInterview = useCallback(async () => {
    // Guard: React StrictMode fires effects twice in dev — only run once
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    setError(null);
    try {
      const data = await fetchQuestion([]);
      historyRef.current = [{ role: 'assistant', content: data.question }];
      setCurrentQuestion(data.question);
      setQuestionCount(1);
      setIsReady(true);
      speak(data.question);
    } catch (e) {
      hasStartedRef.current = false; // allow retry if it failed
      setError('Failed to start interview. Check that the backend is running.');
    }
  }, [fetchQuestion, speak]);

  // ── Start listening ───────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (isSpeaking || isProcessingRef.current) return;
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition is not supported. Please use Chrome.');
      return;
    }

    window.speechSynthesis.cancel();

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.continuous = true;       // keep going until user taps stop
    recognition.interimResults = true;

    recognition.onresult = (e) => {
      let text = '';
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      setTranscript(text);
      transcriptRef.current = text;
    };

    // AUTO-SUBMIT when recognition stops for any reason (network, silence, stop())
    recognition.onend = () => {
      setIsListening(false);
      isListeningRef.current = false;
      recognitionRef.current = null;

      const captured = transcriptRef.current.trim();
      if (captured && !isProcessingRef.current) {
        submitAnswer(captured);
      }
    };

    recognition.onerror = (e) => {
      if (e.error === 'aborted' || e.error === 'no-speech') return;
      setError(`Mic error: ${e.error}`);
      setIsListening(false);
      isListeningRef.current = false;
    };

    recognitionRef.current = recognition;
    transcriptRef.current = '';
    setTranscript('');
    isListeningRef.current = true;
    setIsListening(true);
    recognition.start();
  }, [isSpeaking, submitAnswer]);

  // ── Stop listening (triggers onend → auto-submit) ────────────────────────
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop(); // triggers onend which auto-submits
    }
  }, []);

  useEffect(() => {
    return () => {
      // Stop all audio on unmount / StrictMode cleanup
      window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      recognitionRef.current?.stop();
    };
  }, []);

  return {
    isReady,
    isListening,
    isSpeaking,
    isProcessing,
    transcript,
    currentQuestion,
    questionCount,
    lastFeedback,
    error,
    startInterview,
    startListening,
    stopListening,
  };
}
