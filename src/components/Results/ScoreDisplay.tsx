import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { QuizResult } from '../../types/quiz.types';
import { getPerformanceRating, formatTime } from '../../utils/helpers';
import { useQuizStore } from '../../store/quizStore';

interface ScoreDisplayProps {
  result: QuizResult;
}

export default function ScoreDisplay({ result }: ScoreDisplayProps) {
  const { t } = useTranslation();
  const { totalPoints } = useQuizStore();
  const rating = getPerformanceRating(result.percentage);
  const pointsEarned = result.correctAnswers * 10;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 mb-6 border border-white/20 dark:border-gray-700/20"
    >
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="text-6xl mb-4"
        >
          {rating.emoji}
        </motion.div>
        <h2 className={`text-3xl font-bold mb-2 ${rating.color}`}>
          {t(`results.${rating.rating}`)}
        </h2>
        <div className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
          {result.score}/{result.totalQuestions}
        </div>
        <div className="text-2xl font-semibold text-gray-600 dark:text-gray-400">
          {result.percentage}%
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {t('results.correct')}
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {result.correctAnswers}
          </div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {t('results.wrong')}
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {result.wrongAnswers}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg text-center">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {t('results.timeSpent')}
          </div>
          <div className="text-xl font-bold text-gray-800 dark:text-white">
            {formatTime(result.timeSpent)}
          </div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg text-center">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            النقاط المكتسبة
          </div>
          <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
            +{pointsEarned} ⭐
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg text-center border border-purple-200/50 dark:border-purple-700/50">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          إجمالي النقاط
        </div>
        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
          {totalPoints} ⭐
        </div>
      </div>
    </motion.div>
  );
}


