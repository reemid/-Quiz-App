export interface Question {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  type?: 'multiple' | 'boolean';
}

export interface ProcessedQuestion extends Question {
  answers: string[];
  selectedAnswer?: string;
  isCorrect?: boolean;
}

export interface QuizSettings {
  category: number;
  difficulty: 'easy' | 'medium' | 'hard';
  amount: number;
}

export interface QuizResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpent: number;
  correctAnswers: number;
  wrongAnswers: number;
  playerName?: string; // اسم اللاعب
  quizId?: string; // معرف الاختبار
  submittedAt?: string; // وقت الإرسال
}

export interface CustomQuiz {
  id: string;
  title: string;
  questions: ProcessedQuestion[];
  createdAt: string;
  createdBy?: string;
  code?: string; // كود الاختبار (مثل Kahoot)
  isPublic?: boolean; // هل الاختبار عام أم خاص
  stats?: {
    totalAttempts: number;
    averageScore: number;
  };
}

export interface Category {
  id: number;
  name: string;
}


