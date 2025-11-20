import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FaRocket, FaPlus, FaList, FaGamepad } from 'react-icons/fa';
import { useQuizStore } from '../store/quizStore';
import { fetchCategories, fetchQuestions } from '../services/api';
import type { QuizSettings } from '../types/quiz.types';
import CategorySelector from '../components/Home/CategorySelector';
import DifficultySelector from '../components/Home/DifficultySelector';
import QuestionCountSelector from '../components/Home/QuestionCountSelector';

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setQuestions, setQuizSettings, resetQuiz, totalPoints, totalQuizzes, bestScore } = useQuizStore();
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<number>(9); // General Knowledge default
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  // Load categories from API on component mount
  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const cats = await fetchCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
      // يمكن إضافة رسالة خطأ للمستخدم هنا
      // TODO: show toast notification or error message
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleStartQuiz = async () => {
    setLoading(true);
    resetQuiz();

    try {
      const settings: QuizSettings = {
        category: selectedCategory,
        difficulty: selectedDifficulty,
        amount: questionCount,
      };

      const questions = await fetchQuestions(settings);
      setQuestions(questions);
      setQuizSettings(settings);
      navigate('/quiz');
    } catch (error) {
      console.error('Error starting quiz:', error);
      // TODO: replace alert with better error UI component
      alert('حدث خطأ في تحميل الأسئلة. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-4">
          {t('app.title')}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          {t('app.subtitle')}
        </p>
      </motion.div>

      {(totalPoints > 0 || totalQuizzes > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 mb-6 border border-white/20 dark:border-gray-700/20"
        >
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي النقاط</div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{totalPoints} ⭐</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">عدد الاختبارات</div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalQuizzes}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">أفضل نتيجة</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{bestScore}%</div>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 mb-6 border border-white/20 dark:border-gray-700/20"
      >
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">
          {t('home.title')}
        </h2>

        <div className="space-y-6">
          <CategorySelector
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            loading={loadingCategories}
          />

          <DifficultySelector
            selectedDifficulty={selectedDifficulty}
            onSelectDifficulty={setSelectedDifficulty}
          />

          <QuestionCountSelector
            questionCount={questionCount}
            onSelectCount={setQuestionCount}
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStartQuiz}
          disabled={loading}
          className="w-full mt-8 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: loading ? undefined : '0 10px 40px rgba(59, 130, 246, 0.4)',
          }}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>{t('home.loading')}</span>
            </>
          ) : (
            <>
              <FaRocket />
              <span>{t('home.startQuiz')}</span>
            </>
          )}
        </motion.button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/join-quiz')}
          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(139, 92, 246, 0.4)',
          }}
        >
          <FaGamepad />
          <span>انضم للاختبار</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/create-quiz')}
          className="bg-gradient-to-r from-green-500 via-teal-500 to-cyan-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-green-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(16, 185, 129, 0.4)',
          }}
        >
          <FaPlus />
          <span>{t('home.createCustom')}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/my-quizzes')}
          className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(249, 115, 22, 0.4)',
          }}
        >
          <FaList />
          <span>{t('home.myQuizzes')}</span>
        </motion.button>
      </div>
    </div>
  );
}


