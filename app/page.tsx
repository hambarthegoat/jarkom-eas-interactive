import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white rounded-lg shadow-2xl p-12 max-w-2xl w-full mx-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-4 text-center">
          Jarkom Quiz Practice
        </h1>
        <p className="text-gray-600 text-center mb-8 text-lg">
          240 Questions • Multiple Choice • Self-Paced Learning
        </p>
        
        <div className="space-y-4 mb-8">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-gray-700">Answer 240 computer networking questions</p>
          </div>
          <div className="flex items-start">
            <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-gray-700">Navigate freely between questions</p>
          </div>
          <div className="flex items-start">
            <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-gray-700">Mark questions for review</p>
          </div>
          <div className="flex items-start">
            <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-gray-700">Retake to improve your score</p>
          </div>
        </div>

        <Link
          href="/quiz/1"
          className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-center text-xl transition duration-200 shadow-lg hover:shadow-xl"
        >
          Start Quiz
        </Link>
        
        <p className="text-gray-500 text-sm text-center mt-6">
          Your progress is automatically saved
        </p>
      </div>
    </div>
  );
}
