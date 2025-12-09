'use client';

import { useState } from 'react';

interface QuestionHeaderProps {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  isMarked: boolean;
  onToggleMark: () => void;
  onCopy?: () => void;
}

export default function QuestionHeader({
  questionNumber,
  totalQuestions,
  questionText,
  isMarked,
  onToggleMark,
  onCopy,
}: QuestionHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (onCopy) {
      onCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-sm font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
            Question {questionNumber} of {totalQuestions}
          </span>
          {isMarked && (
            <span className="ml-2 text-xs font-semibold text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full">
              Marked
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-lg font-medium transition bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            {copied ? '✓ Copied!' : '📋 Copy Q&A'}
          </button>
          <button
            onClick={onToggleMark}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isMarked
                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {isMarked ? '★ Marked' : '☆ Mark'}
          </button>
        </div>
      </div>
      <h2 className="text-xl md:text-2xl font-semibold text-gray-800 leading-relaxed select-text">
        {questionText}
      </h2>
    </div>
  );
}
