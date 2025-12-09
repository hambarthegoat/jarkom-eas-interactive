'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store';
import type { QuestionSummary } from '@/lib/quiz';

interface SidebarProps {
  allQuestions: QuestionSummary[];
  currentQuestionId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  allQuestions,
  currentQuestionId,
  isOpen,
  onClose,
}: SidebarProps) {
  const router = useRouter();
  const [, forceUpdate] = useState({});
  
  // Subscribe with selector to force re-renders
  const answers = useQuizStore((state) => state.answers);
  const markedQuestions = useQuizStore((state) => state.markedQuestions);
  const revealedQuestions = useQuizStore((state) => state.revealedQuestions);
  const updateCounter = useQuizStore((state) => state._updateCounter);

  // Force re-render when updateCounter changes
  useEffect(() => {
    forceUpdate({});
  }, [updateCounter, answers, markedQuestions, revealedQuestions]);

  const getStatusColor = (status: 'current' | 'answered' | 'marked' | 'revealed' | 'normal') => {
    switch (status) {
      case 'current':
        return 'bg-blue-600 text-white border-blue-600';
      case 'answered':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'marked':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'revealed':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-white text-gray-700 border-gray-300 hover:border-blue-400';
    }
  };

  const handleQuestionClick = (questionId: string) => {
    onClose();
    window.location.href = `/quiz/${questionId}`;
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out z-40 ${
          isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-bold text-lg text-gray-800">All Questions</h3>
            <button
              onClick={onClose}
              className="lg:hidden p-2 hover:bg-gray-100 rounded"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Legend */}
          <div className="p-4 border-b border-gray-200 space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-600 rounded"></div>
              <span>Current</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
              <span>Marked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-100 border border-purple-300 rounded"></div>
              <span>Revealed</span>
            </div>
          </div>

          {/* Question Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-6 gap-2">
              {allQuestions.map((question, index) => {
                // Determine status based on subscribed state values
                let status: 'current' | 'answered' | 'marked' | 'revealed' | 'normal' = 'normal';
                
                if (question.id === currentQuestionId) {
                  status = 'current';
                } else if (markedQuestions.has(question.id)) {
                  status = 'marked';
                } else if (revealedQuestions.has(question.id)) {
                  status = 'revealed';
                } else if (answers[question.id]) {
                  status = 'answered';
                }

                // Debug log for first few questions
                if (index < 5) {
                  console.log(`Q${index + 1}:`, question.id, 'status:', status, 'marked:', markedQuestions.has(question.id), 'answered:', !!answers[question.id]);
                }
                
                return (
                  <button
                    key={question.id}
                    onClick={() => handleQuestionClick(question.id)}
                    className={`aspect-square flex items-center justify-center border-2 rounded-lg font-semibold text-sm transition ${getStatusColor(
                      status
                    )}`}
                    title={`Question ${index + 1}: ${question.questionText.substring(0, 50)}...`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => router.push('/result')}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              View Results
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
