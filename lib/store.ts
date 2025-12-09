import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface QuizState {
  // User answers: questionId -> selected option label
  answers: Record<string, string>;
  // Marked questions for review
  markedQuestions: Set<string>;
  // Revealed answers (when user clicks "Reveal Answer")
  revealedQuestions: Set<string>;
  // Update counter to force re-renders
  _updateCounter: number;
  
  // Actions
  setAnswer: (questionId: string, optionLabel: string) => void;
  toggleMark: (questionId: string) => void;
  revealAnswer: (questionId: string) => void;
  resetQuiz: () => void;
  getQuestionStatus: (questionId: string, currentId: string) => QuestionStatus;
}

export type QuestionStatus = 
  | 'current' 
  | 'answered' 
  | 'marked' 
  | 'revealed' 
  | 'normal';

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      answers: {},
      markedQuestions: new Set(),
      revealedQuestions: new Set(),
      _updateCounter: 0,

      setAnswer: (questionId, optionLabel) => {
        set((state) => {
          const newAnswers = { ...state.answers };
          // Toggle: if clicking the same answer, deselect it
          if (newAnswers[questionId] === optionLabel) {
            delete newAnswers[questionId];
          } else {
            newAnswers[questionId] = optionLabel;
          }
          return { answers: newAnswers, _updateCounter: state._updateCounter + 1 };
        });
      },

      toggleMark: (questionId) => {
        set((state) => {
          const newMarked = new Set(state.markedQuestions);
          if (newMarked.has(questionId)) {
            newMarked.delete(questionId);
          } else {
            newMarked.add(questionId);
          }
          return { markedQuestions: newMarked, _updateCounter: state._updateCounter + 1 };
        });
      },

      revealAnswer: (questionId) => {
        set((state) => {
          const newRevealed = new Set(state.revealedQuestions);
          if (newRevealed.has(questionId)) {
            newRevealed.delete(questionId);
          } else {
            newRevealed.add(questionId);
          }
          return { revealedQuestions: newRevealed, _updateCounter: state._updateCounter + 1 };
        });
      },

      resetQuiz: () => {
        set({
          answers: {},
          markedQuestions: new Set(),
          revealedQuestions: new Set(),
          _updateCounter: 0,
        });
      },

      getQuestionStatus: (questionId, currentId) => {
        const state = get();
        
        if (questionId === currentId) {
          return 'current';
        }
        
        // Marked takes priority over other states
        if (state.markedQuestions.has(questionId)) {
          return 'marked';
        }
        
        if (state.revealedQuestions.has(questionId)) {
          return 'revealed';
        }
        
        if (state.answers[questionId]) {
          return 'answered';
        }
        
        return 'normal';
      },
    }),
    {
      name: 'quiz-storage',
      // Custom serialization for Sets
      partialize: (state) => ({
        answers: state.answers,
        markedQuestions: Array.from(state.markedQuestions),
        revealedQuestions: Array.from(state.revealedQuestions),
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Convert arrays back to Sets
          state.markedQuestions = new Set(state.markedQuestions as unknown as string[]);
          state.revealedQuestions = new Set(state.revealedQuestions as unknown as string[]);
        }
      },
    }
  )
);
