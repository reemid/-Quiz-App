import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface ProgressBarProps {
  current: number;
  total: number;
}

export default function ProgressBar({ current, total }: ProgressBarProps) {
  const { t } = useTranslation();
  const percentage = (current / total) * 100; // calculate progress percentage

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('quiz.question')} {current} {t('quiz.of')} {total}
        </span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {Math.round(percentage)}%
        </span>
      </div>
      <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 backdrop-blur-sm rounded-full h-3 overflow-hidden border border-gray-300/20 dark:border-gray-600/20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full shadow-lg"
          style={{
            boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
          }}
        />
      </div>
    </div>
  );
}


