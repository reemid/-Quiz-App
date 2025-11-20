import type { Question, ProcessedQuestion } from '../types/quiz.types';

/**
 * Decode HTML entities in text
 * Open Trivia DB returns questions with HTML entities like &quot; &amp; etc
 * Using textarea trick is simpler than regex replace
 */
export function decodeHtmlEntities(text: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
  // alternative: could use he library but this works fine
  // tried using DOMParser but this is simpler and works better
}

/**
 * Shuffle array using Fisher-Yates algorithm
 * Used to randomize answer options so correct answer isn't always first
 * Found this algorithm online, works great!
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]; // don't mutate original
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; // swap
  }
  return shuffled;
}

/**
 * Process question from API and prepare it for the quiz
 */
export function processQuestion(question: Question): ProcessedQuestion {
  const decodedQuestion = decodeHtmlEntities(question.question);
  const decodedCorrect = decodeHtmlEntities(question.correct_answer);
  const decodedIncorrect = question.incorrect_answers.map(answer =>
    decodeHtmlEntities(answer)
  );

  const allAnswers = [decodedCorrect, ...decodedIncorrect];
  const shuffledAnswers = shuffleArray(allAnswers);

  return {
    ...question,
    question: decodedQuestion,
    correct_answer: decodedCorrect,
    incorrect_answers: decodedIncorrect,
    answers: shuffledAnswers,
  };
}

/**
 * Format time in seconds to MM:SS
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Generate unique ID
 * Simple approach - timestamp + random string
 * Could use uuid library but this is enough for our use case
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Calculate percentage
 */
export function calculatePercentage(score: number, total: number): number {
  return Math.round((score / total) * 100);
}

/**
 * Get performance rating based on percentage
 * Note: Text is now handled by i18n in ScoreDisplay component
 * Thresholds are somewhat arbitrary but seem reasonable
 */
export function getPerformanceRating(percentage: number): {
  rating: 'excellent' | 'veryGood' | 'good' | 'needsImprovement';
  emoji: string;
  color: string;
} {
  if (percentage >= 90) {
    return { rating: 'excellent', emoji: '🌟', color: 'text-green-500' };
  } else if (percentage >= 75) {
    return { rating: 'veryGood', emoji: '👍', color: 'text-blue-500' };
  } else if (percentage >= 60) {
    return { rating: 'good', emoji: '✅', color: 'text-yellow-500' };
  } else {
    return { rating: 'needsImprovement', emoji: '📚', color: 'text-red-500' };
  }
  // TODO: maybe add more granular ratings? like "perfect" for 100%?
}


