'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getQuestion, getAllQuestions } from '@/lib/quiz';
import { useQuizStore } from '@/lib/store';
import type { QuizQuestion, QuestionSummary } from '@/lib/quiz';
import QuestionHeader from '@/app/components/QuestionHeader';
import OptionsList from '@/app/components/OptionsList';
import NavigationButtons from '@/app/components/NavigationButtons';
import Sidebar from '@/app/components/Sidebar';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const questionId = params.id as string;
  
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [allQuestions, setAllQuestions] = useState<QuestionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const { answers, setAnswer, toggleMark, revealAnswer, markedQuestions, revealedQuestions } = useQuizStore();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        
        const [questionData, questionsData] = await Promise.all([
          getQuestion(questionId),
          getAllQuestions(),
        ]);

        console.log('Loaded questions:', questionsData.length);
        console.log('Current question ID:', questionId);

        if (!questionData) {
          setError('Question not found');
          return;
        }

        setQuestion(questionData);
        setAllQuestions(questionsData);
      } catch (err) {
        console.error('Error loading question:', err);
        setError('Failed to load question');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [questionId]);

  const handleAnswerSelect = (optionLabel: string) => {
    setAnswer(questionId, optionLabel);
  };

  const handleMarkToggle = () => {
    toggleMark(questionId);
  };

  const handleReveal = () => {
    revealAnswer(questionId);
  };

  const handleNext = () => {
    if (allQuestions.length === 0) return;
    const currentIndex = allQuestions.findIndex(q => q.id === questionId);
    console.log('Next clicked, currentIndex:', currentIndex, 'total:', allQuestions.length);
    if (currentIndex >= 0 && currentIndex < allQuestions.length - 1) {
      const nextId = allQuestions[currentIndex + 1].id;
      console.log('Navigating to:', nextId);
      window.location.href = `/quiz/${nextId}`;
    }
  };

  const handlePrevious = () => {
    if (allQuestions.length === 0) return;
    const currentIndex = allQuestions.findIndex(q => q.id === questionId);
    console.log('Previous clicked, currentIndex:', currentIndex);
    if (currentIndex > 0) {
      const prevId = allQuestions[currentIndex - 1].id;
      console.log('Navigating to:', prevId);
      window.location.href = `/quiz/${prevId}`;
    }
  };

  const handleSubmit = () => {
    router.push('/result');
  };

  const handleCopyQuestionAndAnswer = () => {
    if (!question) return;
    
    const copyText = `${question.questionText}

${question.options.map(opt => `${opt.optionLabel}. ${opt.optionText}`).join('\n')}`;
    
    navigator.clipboard.writeText(copyText);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading question...</p>
        </div>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Question not found'}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Calculate current index safely
  const currentIndex = allQuestions.length > 0 ? allQuestions.findIndex(q => q.id === questionId) : -1;
  const questionNumber = currentIndex >= 0 ? currentIndex + 1 : 0;
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex === allQuestions.length - 1;
  const selectedAnswer = answers[questionId];
  const isMarked = markedQuestions.has(questionId);
  const isRevealed = revealedQuestions.has(questionId);
  const correctAnswer = question.options.find(opt => opt.isCorrect)?.optionLabel;

  console.log('Render - questionId:', questionId, 'currentIndex:', currentIndex, 'questionNumber:', questionNumber, 'allQuestions.length:', allQuestions.length);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 bg-blue-600 text-white p-3 rounded-lg shadow-lg"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 lg:mr-80 p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            <QuestionHeader
              questionNumber={questionNumber}
              totalQuestions={allQuestions.length}
              questionText={question.questionText}
              isMarked={isMarked}
              onToggleMark={handleMarkToggle}
              onCopy={handleCopyQuestionAndAnswer}
            />

            <OptionsList
              options={question.options}
              selectedAnswer={selectedAnswer}
              correctAnswer={isRevealed ? correctAnswer : undefined}
              onSelect={handleAnswerSelect}
            />

            <NavigationButtons
              isFirst={isFirst}
              isLast={isLast}
              isRevealed={isRevealed}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onReveal={handleReveal}
              onSubmit={handleSubmit}
            />
          </div>
        </div>

        {/* Sidebar */}
        <Sidebar
          allQuestions={allQuestions}
          currentQuestionId={questionId}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>
    </div>
  );
}
