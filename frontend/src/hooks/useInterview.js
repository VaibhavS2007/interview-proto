import { useState, useCallback, useRef } from 'react';

const generateId = () => Math.random().toString(36).substring(2, 9);

export function useInterview(role, company, weakAreas = [], interviewMode = 'mixed') {
  const [conversationHistory, setConversationHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [category, setCategory] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);

  // Use a ref for history so callbacks always have fresh access
  const historyRef = useRef([]);
  const currentQuestionRef = useRef(null);

  const updateHistory = (newHistory) => {
    historyRef.current = newHistory;
    setConversationHistory(newHistory);
  };

  const fetchFeedback = async (questionText, answerText) => {
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, company, question: questionText, answer: answerText }),
      });
      if (!response.ok) return null;
      return await response.json();
    } catch (e) {
      console.error('Feedback error:', e);
      return null;
    }
  };

  const fetchNextQuestion = async (history) => {
    const cleanHistory = history.map(({ role, content }) => ({ role, content }));
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, company, conversationHistory: cleanHistory, weakAreas, interviewMode }),
    });
    if (!response.ok) throw new Error('Failed to fetch AI response');
    return await response.json();
  };

  const sendAnswer = useCallback(async (answerText) => {
    setIsLoading(true);
    try {
      // Always read from the ref for the latest history
      let newHistory = [...historyRef.current];
      let userMsgId = null;

      if (answerText) {
        userMsgId = generateId();
        newHistory = [...newHistory, { id: userMsgId, role: 'user', content: answerText }];
        updateHistory(newHistory);
      }

      const fetchPromises = [];
      let feedbackPromise = null;
      if (answerText && currentQuestionRef.current) {
        feedbackPromise = fetchFeedback(currentQuestionRef.current, answerText);
        fetchPromises.push(feedbackPromise);
      }

      const chatPromise = fetchNextQuestion(newHistory);
      fetchPromises.push(chatPromise);

      const results = await Promise.all(fetchPromises);

      let feedbackData = null;
      let chatData = null;

      if (feedbackPromise) {
        feedbackData = results[0];
        chatData = results[1];
      } else {
        chatData = results[0];
      }

      if (feedbackData && userMsgId) {
        newHistory = newHistory.map(msg =>
          msg.id === userMsgId ? { ...msg, feedback: feedbackData } : msg
        );
      }

      const finalHistory = [
        ...newHistory,
        { id: generateId(), role: 'assistant', content: chatData.question, category: chatData.category }
      ];

      updateHistory(finalHistory);
      currentQuestionRef.current = chatData.question;
      setCurrentQuestion(chatData.question);
      setCategory(chatData.category);
      setQuestionCount(prev => prev + 1);

      return chatData;
    } catch (error) {
      console.error('Error in useInterview:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [role, company]); // no longer depends on conversationHistory

  const retryAnswer = useCallback(async (messageId, newAnswerText) => {
    setIsLoading(true);
    try {
      const msgIndex = historyRef.current.findIndex(m => m.id === messageId);
      if (msgIndex === -1) return;

      let newHistory = historyRef.current.slice(0, msgIndex);
      const userMsgId = generateId();
      newHistory.push({ id: userMsgId, role: 'user', content: newAnswerText });

      updateHistory(newHistory);

      const priorQuestionMsg = newHistory.slice().reverse().find(m => m.role === 'assistant');
      const questionText = priorQuestionMsg ? priorQuestionMsg.content : 'Tell me about yourself.';

      const [feedbackData, chatData] = await Promise.all([
        fetchFeedback(questionText, newAnswerText),
        fetchNextQuestion(newHistory)
      ]);

      if (feedbackData) {
        newHistory = newHistory.map(msg =>
          msg.id === userMsgId ? { ...msg, feedback: feedbackData } : msg
        );
      }

      const finalHistory = [
        ...newHistory,
        { id: generateId(), role: 'assistant', content: chatData.question, category: chatData.category }
      ];

      updateHistory(finalHistory);
      currentQuestionRef.current = chatData.question;
      setCurrentQuestion(chatData.question);
      setCategory(chatData.category);
      setQuestionCount(prev => prev + 1);

    } catch (error) {
      console.error('Error in retryAnswer:', error);
    } finally {
      setIsLoading(false);
    }
  }, [role, company, interviewMode]);

  return {
    conversationHistory,
    currentQuestion,
    isLoading,
    sendAnswer,
    retryAnswer,
    category,
    questionCount
  };
}
