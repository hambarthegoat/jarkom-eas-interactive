interface NavigationButtonsProps {
  isFirst: boolean;
  isLast: boolean;
  isRevealed: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onReveal: () => void;
  onSubmit: () => void;
}

export default function NavigationButtons({
  isFirst,
  isLast,
  isRevealed,
  onPrevious,
  onNext,
  onReveal,
  onSubmit,
}: NavigationButtonsProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Previous Button */}
        <button
          onClick={onPrevious}
          disabled={isFirst}
          className={`flex-1 px-6 py-3 rounded-lg font-semibold transition ${
            isFirst
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-gray-700 text-white hover:bg-gray-800'
          }`}
        >
          ← Previous
        </button>

        {/* Reveal Answer Button */}
        <button
          onClick={onReveal}
          className="flex-1 px-6 py-3 rounded-lg font-semibold transition bg-purple-600 text-white hover:bg-purple-700"
        >
          {isRevealed ? '🙈 Hide Answer' : '👁️ Reveal Answer'}
        </button>

        {/* Next/Submit Button */}
        {isLast ? (
          <button
            onClick={onSubmit}
            className="flex-1 px-6 py-3 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition"
          >
            Submit Quiz →
          </button>
        ) : (
          <button
            onClick={onNext}
            className="flex-1 px-6 py-3 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700 transition"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
