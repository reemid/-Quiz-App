import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProcessedQuestion, QuizResult, CustomQuiz, QuizSettings } from '../types/quiz.types';

interface QuizState {
  // Current quiz
  questions: ProcessedQuestion[];
  currentQuestionIndex: number;
  answers: Record<number, string>;
  startTime: number | null;
  endTime: number | null;
  isQuizActive: boolean;
  quizSettings: QuizSettings | null;
  isCustomQuiz: boolean;
  customQuizId: string | null;

  // Results
  result: QuizResult | null;

  // Custom quizzes
  customQuizzes: CustomQuiz[];

  // Points & Stats
  totalPoints: number;
  totalQuizzes: number;
  bestScore: number;

  // Actions
  setQuestions: (questions: ProcessedQuestion[]) => void;
  setQuizSettings: (settings: QuizSettings) => void;
  setCustomQuiz: (quiz: CustomQuiz) => void;
  selectAnswer: (questionIndex: number, answer: string) => void;
  nextQuestion: () => void;
  startQuiz: () => void;
  finishQuiz: () => void;
  resetQuiz: () => void;
  saveCustomQuiz: (quiz: CustomQuiz) => void;
  deleteCustomQuiz: (id: string) => void;
  getCustomQuiz: (id: string) => CustomQuiz | undefined;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      questions: [],
      currentQuestionIndex: 0,
      answers: {},
      startTime: null,
      endTime: null,
      isQuizActive: false,
      quizSettings: null,
      isCustomQuiz: false,
      customQuizId: null,
      result: null,
      customQuizzes: [],
      totalPoints: 0,
      totalQuizzes: 0,
      bestScore: 0,

      setQuestions: (questions) =>
        set({
          questions,
          currentQuestionIndex: 0,
          answers: {}, // reset answers when new quiz starts
          isCustomQuiz: false,
        }),

      setQuizSettings: (settings) => set({ quizSettings: settings }),

      setCustomQuiz: (quiz) =>
        set({
          questions: quiz.questions,
          currentQuestionIndex: 0,
          answers: {},
          isCustomQuiz: true,
          customQuizId: quiz.id,
        }),

      selectAnswer: (questionIndex, answer) => {
        // save user's answer for this question
        set({ answers: { ...get().answers, [questionIndex]: answer } });
      },

      nextQuestion: () => {
        const { currentQuestionIndex, questions } = get();
        if (currentQuestionIndex < questions.length - 1) {
          set({ currentQuestionIndex: currentQuestionIndex + 1 });
        }
      },

      // Start quiz timer
      startQuiz: () => set({ startTime: Date.now(), isQuizActive: true }),

      finishQuiz: () => {
        const { questions, answers, startTime } = get();
        const endTime = Date.now();
        const timeSpent = startTime ? Math.floor((endTime - startTime) / 1000) : 0;

        // Count correct answers
        let correctAnswers = 0;
        questions.forEach((question, index) => {
          const selectedAnswer = answers[index];
          if (selectedAnswer === question.correct_answer) {
            correctAnswers++;
          }
        });
        // could also use reduce but forEach is clearer here

        const score = correctAnswers;
        const totalQuestions = questions.length;
        const percentage = Math.round((score / totalQuestions) * 100);

        const result: QuizResult = {
          score,
          totalQuestions,
          percentage,
          timeSpent,
          correctAnswers,
          wrongAnswers: totalQuestions - correctAnswers,
        };

      // Update points and stats
      // 10 points for each correct answer - يمكن تعديل هذه القيمة
      // TODO: maybe add bonus points for speed? or difficulty multiplier?
      const { totalPoints: currentPoints, totalQuizzes: currentQuizzes, bestScore: currentBest } = get();
        const pointsEarned = correctAnswers * 10;
        const newTotalPoints = currentPoints + pointsEarned;
        const newTotalQuizzes = currentQuizzes + 1;
        const newBestScore = Math.max(currentBest, percentage);

        set({
          endTime,
          result,
          isQuizActive: false,
          totalPoints: newTotalPoints,
          totalQuizzes: newTotalQuizzes,
          bestScore: newBestScore,
        });
      },

      resetQuiz: () =>
        set({
          questions: [],
          currentQuestionIndex: 0,
          answers: {},
          startTime: null,
          endTime: null,
          isQuizActive: false,
          result: null,
          quizSettings: null,
          isCustomQuiz: false,
          customQuizId: null,
        }),

      saveCustomQuiz: (quiz) => {
        const { customQuizzes } = get();
        const existingIndex = customQuizzes.findIndex((q) => q.id === quiz.id);
        let updatedQuizzes: CustomQuiz[];

        if (existingIndex >= 0) {
          updatedQuizzes = [...customQuizzes];
          updatedQuizzes[existingIndex] = quiz;
        } else {
          updatedQuizzes = [...customQuizzes, quiz];
        }

        set({ customQuizzes: updatedQuizzes });
      },

      deleteCustomQuiz: (id) => {
        const { customQuizzes } = get();
        set({
          customQuizzes: customQuizzes.filter((quiz) => quiz.id !== id),
        });
      },

      getCustomQuiz: (id) => {
        const { customQuizzes } = get();
        return customQuizzes.find((quiz) => quiz.id === id);
      },
    }),
    {
      name: 'quiz-storage',
      partialize: (state) => ({
        customQuizzes: state.customQuizzes,
        totalPoints: state.totalPoints,
        totalQuizzes: state.totalQuizzes,
        bestScore: state.bestScore,
      }),
    }
  )
);

