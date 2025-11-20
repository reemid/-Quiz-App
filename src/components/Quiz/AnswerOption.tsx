import { motion } from 'framer-motion';
import Card3D from '../3D/Card3D';

interface AnswerOptionProps {
  answer: string;
  index: number;
  isSelected: boolean;
  isCorrect: boolean | null;
  isAnswered: boolean;
  onClick: () => void;
}

const optionLabels = ['A', 'B', 'C', 'D']; // could add more if needed

export default function AnswerOption({
  answer,
  index,
  isSelected,
  isCorrect,
  isAnswered,
  onClick,
}: AnswerOptionProps) {
  const getButtonStyles = () => {
    // different styles based on answer state
    if (!isAnswered) {
      return isSelected
        ? 'bg-blue-500 text-white border-blue-600'
        : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white border-gray-300 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-gray-600';
    }

    if (isCorrect === true) {
      return 'bg-green-500 text-white border-green-600';
    }

    if (isSelected && isCorrect === false) {
      return 'bg-red-500 text-white border-red-600';
    }

    return 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border-gray-300 dark:border-gray-600';
  };

  return (
    <Card3D className={isAnswered ? '' : 'cursor-pointer'}>
      <motion.button
        whileHover={!isAnswered ? { scale: 1.02 } : {}}
        whileTap={!isAnswered ? { scale: 0.98 } : {}}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation(); // prevent event bubbling
          if (!isAnswered) {
            onClick();
          }
        }}
        disabled={isAnswered}
        type="button"
        className={`w-full p-4 rounded-xl border-2 transition-all text-right flex items-center gap-4 ${getButtonStyles()} ${
          isAnswered ? 'cursor-not-allowed' : 'cursor-pointer'
        } bg-white/70 dark:bg-gray-700/70 backdrop-blur-md relative z-10`}
        style={{ transformStyle: 'preserve-3d', pointerEvents: isAnswered ? 'none' : 'auto' }}
      >
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold ${
          isAnswered && isCorrect === true
            ? 'bg-green-600 text-white'
            : isSelected && isCorrect === false
            ? 'bg-red-600 text-white'
            : isSelected
            ? 'bg-blue-600 text-white'
            : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
        }`}
      >
        {optionLabels[index]}
      </div>
      <div className="flex-1 text-lg font-medium">{answer}</div>
      {isAnswered && isCorrect === true && (
        <span className="text-2xl">✓</span>
      )}
        {isSelected && isCorrect === false && (
          <span className="text-2xl">✗</span>
        )}
      </motion.button>
    </Card3D>
  );
}


