'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllQuestions, getCorrectAnswer } from '@/lib/quiz';
import { useQuizStore } from '@/lib/store';
import type { QuestionSummary } from '@/lib/quiz';

interface QuestionResult {
  questionId: string;
  questionNumber: number;
  questionText: string;
  userAnswer?: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export default function ResultPage() {
  const router = useRouter();
  const { answers, resetQuiz } = useQuizStore();
  
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [allQuestions, setAllQuestions] = useState<QuestionSummary[]>([]);

  useEffect(() => {
    async function loadResults() {
      try {
        setLoading(true);
        const questionsData = await getAllQuestions();
        setAllQuestions(questionsData);

        // Get correct answers for all questions
        const resultsPromises = questionsData.map(async (q, index) => {
          const correctAnswer = await getCorrectAnswer(q.id);
          const userAnswer = answers[q.id];
          
          return {
            questionId: q.id,
            questionNumber: index + 1,
            questionText: q.questionText,
            userAnswer,
            correctAnswer: correctAnswer || '',
            isCorrect: userAnswer === correctAnswer,
          };
        });

        const resultsData = await Promise.all(resultsPromises);
        setResults(resultsData);
      } catch (error) {
        console.error('Error loading results:', error);
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, [answers]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Calculating your results...</p>
        </div>
      </div>
    );
  }

  const totalQuestions = results.length;
  const answeredQuestions = results.filter(r => r.userAnswer).length;
  const correctAnswers = results.filter(r => r.isCorrect).length;
  const wrongAnswers = results.filter(r => r.userAnswer && !r.isCorrect).length;
  const unansweredQuestions = totalQuestions - answeredQuestions;
  const score = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(2) : '0.00';
  const wrongResults = results.filter(r => r.userAnswer && !r.isCorrect);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
            Quiz Results
          </h1>

          {/* Score Display */}
          <div className="text-center mb-8">
            <div className="inline-block">
              <div className="text-6xl font-bold text-blue-600 mb-2">
                {score}%
              </div>
              <div className="text-gray-600">Your Score</div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-800">{totalQuestions}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{wrongAnswers}</div>
              <div className="text-sm text-gray-600">Wrong</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{unansweredQuestions}</div>
              <div className="text-sm text-gray-600">Unanswered</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => router.push('/quiz/1')}
              className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Continue Quiz
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to reset all answers?')) {
                  resetQuiz();
                  router.push('/');
                }
              }}
              className="flex-1 bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-700 transition"
            >
              Reset Quiz
            </button>
          </div>
        </div>

        {/* Wrong Answers Section */}
        {wrongResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Review Wrong Answers ({wrongResults.length})
            </h2>
            <div className="space-y-4">
              {wrongResults.map((result) => (
                <div
                  key={result.questionId}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-blue-600">
                          Q{result.questionNumber}:
                        </span>
                        <span className="text-gray-800">
                          {result.questionText}
                        </span>
                      </div>
                      <div className="ml-0 space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-red-600 font-semibold">Your answer:</span>
                          <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                            {result.userAnswer}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-green-600 font-semibold">Correct answer:</span>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                            {result.correctAnswer}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => router.push(`/quiz/${result.questionId}`)}
                      className="ml-4 bg-blue-100 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-200 transition text-sm font-medium"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Perfect Score Message */}
        {wrongResults.length === 0 && answeredQuestions === totalQuestions && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-green-800 mb-2">
              Perfect Score!
            </h2>
            <p className="text-green-700">
              Congratulations! You answered all questions correctly!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
