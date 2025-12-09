import type { QuizOption } from '@/lib/quiz';

interface OptionsListProps {
  options: QuizOption[];
  selectedAnswer?: string;
  correctAnswer?: string;
  onSelect: (optionLabel: string) => void;
}

export default function OptionsList({
  options,
  selectedAnswer,
  correctAnswer,
  onSelect,
}: OptionsListProps) {
  const getOptionStyle = (optionLabel: string) => {
    const isSelected = selectedAnswer === optionLabel;
    const isCorrect = correctAnswer === optionLabel;
    const isWrong = correctAnswer && selectedAnswer === optionLabel && !isCorrect;

    if (isCorrect) {
      return 'bg-green-100 border-green-500 text-green-900';
    }
    if (isWrong) {
      return 'bg-red-100 border-red-500 text-red-900';
    }
    if (isSelected) {
      return 'bg-blue-100 border-blue-500 text-blue-900';
    }
    return 'bg-white border-gray-300 text-gray-800 hover:border-blue-400 hover:bg-blue-50';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <p className="text-sm font-semibold text-gray-600 mb-4">Select one:</p>
      <div className="space-y-3">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.optionLabel)}
            disabled={!!correctAnswer}
            className={`w-full text-left p-4 border-2 rounded-lg transition ${getOptionStyle(
              option.optionLabel
            )} ${correctAnswer ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="flex items-start">
              <span className="font-bold mr-3 flex-shrink-0 select-text">
                {option.optionLabel}.
              </span>
              <span className="flex-1 select-text">{option.optionText}</span>
              {correctAnswer === option.optionLabel && (
                <svg
                  className="w-6 h-6 text-green-600 flex-shrink-0 ml-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
