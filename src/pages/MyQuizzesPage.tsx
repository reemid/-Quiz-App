import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaTrash, FaCopy, FaArrowLeft, FaExternalLinkAlt, FaChartBar, FaUsers } from 'react-icons/fa';
import { useQuizStore } from '../store/quizStore';
import { firebaseService } from '../services/firebase';

interface QuizStats {
  quizId: string;
  totalAttempts: number;
  averageScore: number;
}

export default function MyQuizzesPage() {
  const navigate = useNavigate();
  const { customQuizzes, deleteCustomQuiz } = useQuizStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quizStats, setQuizStats] = useState<Record<string, QuizStats>>({});
  const [loadingStats, setLoadingStats] = useState<Record<string, boolean>>({});

  const handleCopyLink = (quizId: string) => {
    // Find the quiz to get its code
    const quiz = customQuizzes.find(q => q.id === quizId);
    if (quiz && quiz.code) {
      // Share the join link with code instead of direct quiz link
      const shareUrl = `${window.location.origin}/join-quiz?code=${quiz.code}`;
      navigator.clipboard.writeText(shareUrl);
    } else {
      // Fallback to direct quiz link if no code
      const shareUrl = `${window.location.origin}/quiz/custom/${quizId}`;
      navigator.clipboard.writeText(shareUrl);
    }
    setCopiedId(quizId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (quizId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الاختبار؟')) {
      deleteCustomQuiz(quizId);
    }
  };

  // Load stats for each quiz
  useEffect(() => {
    const loadStats = async () => {
      // Load stats for all quizzes in parallel
      const statsPromises = customQuizzes.map(async (quiz) => {
        // Only load if not already loaded and not currently loading
        if (loadingStats[quiz.id] || quizStats[quiz.id]) {
          return;
        }

        setLoadingStats(prev => ({ ...prev, [quiz.id]: true }));
        
        try {
          const results = await firebaseService.getQuizResults(quiz.id);
          if (results && results.length > 0) {
            const totalAttempts = results.length;
            const averageScore = Math.round(
              results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / totalAttempts
            );
            
            setQuizStats(prev => ({
              ...prev,
              [quiz.id]: { quizId: quiz.id, totalAttempts, averageScore }
            }));
          }
        } catch (error) {
          console.error('Error loading stats for quiz:', quiz.id, error);
        } finally {
          setLoadingStats(prev => ({ ...prev, [quiz.id]: false }));
        }
      });

      await Promise.all(statsPromises);
    };

    if (customQuizzes.length > 0) {
      loadStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customQuizzes.length]); // Only reload when number of quizzes changes

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
      >
        <FaArrowLeft />
        <span>العودة</span>
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
          اختباراتي
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          إدارة الاختبارات المخصصة التي أنشأتها
        </p>
      </motion.div>

      {customQuizzes.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-12 text-center border border-white/20 dark:border-gray-700/20"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            لا توجد اختبارات مخصصة بعد
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/create-quiz')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold"
          >
            إنشاء اختبار جديد
          </motion.button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {customQuizzes.map((quiz) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-xl p-6 border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                    {quiz.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {quiz.questions.length} سؤال • أنشئ في{' '}
                    {new Date(quiz.createdAt).toLocaleDateString('ar')}
                  </p>
                  {quiz.code && (
                    <p className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mt-1">
                      الكود: {quiz.code}
                    </p>
                  )}
                  {quizStats[quiz.id] && (
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                        <FaUsers className="text-xs" />
                        {quizStats[quiz.id].totalAttempts} مشارك
                      </span>
                      <span className="text-green-600 dark:text-green-400">
                        متوسط: {quizStats[quiz.id].averageScore}%
                      </span>
                    </div>
                  )}
                  {loadingStats[quiz.id] && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      جاري تحميل الإحصائيات...
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleCopyLink(quiz.id)}
                    className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                    title="نسخ الرابط"
                  >
                    {copiedId === quiz.id ? (
                      <span className="text-green-500">✓</span>
                    ) : (
                      <FaCopy />
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigate(`/quiz-results/${quiz.id}`)}
                    className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                    title="عرض النتائج"
                  >
                    <FaChartBar />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigate(`/quiz/custom/${quiz.id}`)}
                    className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all"
                    title="فتح الاختبار"
                  >
                    <FaExternalLinkAlt />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(quiz.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    title="حذف"
                  >
                    <FaTrash />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}


