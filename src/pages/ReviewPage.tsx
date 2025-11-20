import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft, FaCheck, FaTimes } from 'react-icons/fa';
import { useQuizStore } from '../store/quizStore';

export default function ReviewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { questions, answers, result, resetQuiz } = useQuizStore();

  if (!questions.length || !result) {
    navigate('/');
    return null;
  }

  const handleBack = () => {
    resetQuiz();
    navigate('/');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleBack}
        className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
      >
        <FaArrowLeft />
        <span>{t('common.back') || 'العودة'}</span>
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
          مراجعة الإجابات
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          راجع جميع الأسئلة وإجاباتك
        </p>
      </motion.div>

      <div className="space-y-6">
        {questions.map((question, index) => {
          const selectedAnswer = answers[index];
          const isCorrect = selectedAnswer === question.correct_answer;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/20 dark:border-gray-700/20"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    {t('quiz.question')} {index + 1}
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                    {question.question}
                  </h3>
                </div>
                {isCorrect ? (
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                    <FaCheck className="text-white" />
                  </div>
                ) : (
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                    <FaTimes className="text-white" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    إجابتك:
                  </div>
                  <div
                    className={`p-3 rounded-lg ${
                      isCorrect
                        ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200'
                        : 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200'
                    }`}
                  >
                    {selectedAnswer || 'لم تجب'}
                  </div>
                </div>
                {!isCorrect && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      الإجابة الصحيحة:
                    </div>
                    <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200">
                      {question.correct_answer}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: questions.length * 0.1 }}
        className="mt-8 text-center"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBack}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
        >
          {t('results.home')}
        </motion.button>
      </motion.div>
    </div>
  );
}

