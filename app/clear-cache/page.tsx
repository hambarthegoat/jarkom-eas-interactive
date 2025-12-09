'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store';

export default function ClearCachePage() {
  const router = useRouter();
  const [cleared, setCleared] = useState(false);
  const resetQuiz = useQuizStore((state) => state.resetQuiz);

  useEffect(() => {
    // Clear all storage
    if (typeof window !== 'undefined') {
      localStorage.clear();
      sessionStorage.clear();
      resetQuiz();
      setCleared(true);
    }
  }, [resetQuiz]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4">
          {cleared ? '✅ Cache Cleared!' : 'Clearing Cache...'}
        </h1>
        <p className="text-gray-600 mb-6">
          {cleared 
            ? 'All saved data has been removed. You can start fresh now.'
            : 'Please wait while we clear your saved data...'}
        </p>
        {cleared && (
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Go to Home
          </button>
        )}
      </div>
    </div>
  );
}
