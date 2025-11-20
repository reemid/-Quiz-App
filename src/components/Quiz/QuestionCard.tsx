import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Card3D from '../3D/Card3D';

interface QuestionCardProps {
  question: string;
  questionNumber: number;
  totalQuestions: number;
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) {
  const { t } = useTranslation();

  return (
    <Card3D className="mb-6">
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.3 }}
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/20"
        style={{ transformStyle: 'preserve-3d' }}
      >
      <div className="mb-4">
        <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-semibold">
          {t('quiz.question')} {questionNumber} {t('quiz.of')} {totalQuestions}
        </span>
      </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white leading-relaxed">
          {question}
        </h2>
      </motion.div>
    </Card3D>
  );
}


