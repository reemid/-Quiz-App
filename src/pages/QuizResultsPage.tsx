import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaTrophy, FaUsers, FaChartLine, FaClock } from 'react-icons/fa';
import { firebaseService } from '../services/firebase';
import type { QuizResult } from '../types/quiz.types';

interface PlayerResult extends QuizResult {
  playerName: string;
  submittedAt: string;
  id: string;
}

export default function QuizResultsPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const [results, setResults] = useState<PlayerResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [quizTitle, setQuizTitle] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      if (!quizId) {
        navigate('/');
        return;
      }

      setLoading(true);

      try {
        console.log('Loading results for quiz:', quizId);
        
        // Get quiz info
        const quiz = await firebaseService.getQuizById(quizId);
        console.log('Quiz found:', quiz ? 'Yes' : 'No');
        if (quiz) {
          setQuizTitle(quiz.title);
        }

        // Get all results for this quiz
        const quizResults = await firebaseService.getQuizResults(quizId);
        console.log('Results loaded:', quizResults.length, 'results');
        console.log('Results data:', quizResults);
        
        if (quizResults && quizResults.length > 0) {
          setResults(quizResults as PlayerResult[]);
        } else {
          console.log('No results found for this quiz');
          setResults([]);
        }
      } catch (error) {
        console.error('Error loading results:', error);
        alert('حدث خطأ في تحميل النتائج. تحقق من Console للمزيد من التفاصيل.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    loadResults();

    // Refresh results every 5 seconds (like Kahoot)
    const interval = setInterval(loadResults, 5000);
    return () => clearInterval(interval);
  }, [quizId, navigate]);

  // Calculate statistics
  const totalAttempts = results.length;
  const averageScore = totalAttempts > 0
    ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / totalAttempts)
    : 0;
  const averageTime = totalAttempts > 0
    ? Math.round(results.reduce((sum, r) => sum + r.timeSpent, 0) / totalAttempts)
    : 0;

  // Sort by score (highest first)
  const sortedResults = [...results].sort((a, b) => b.percentage - a.percentage);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل النتائج...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/my-quizzes')}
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
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
          نتائج الاختبار
        </h1>
        {quizTitle && (
          <p className="text-xl text-gray-600 dark:text-gray-400">{quizTitle}</p>
        )}
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-xl p-6 border border-white/20 dark:border-gray-700/20"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <FaUsers className="text-2xl text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">عدد المشاركين</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{totalAttempts}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-xl p-6 border border-white/20 dark:border-gray-700/20"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <FaChartLine className="text-2xl text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">متوسط النتيجة</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{averageScore}%</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-xl p-6 border border-white/20 dark:border-gray-700/20"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <FaClock className="text-2xl text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">متوسط الوقت</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {Math.floor(averageTime / 60)}:{(averageTime % 60).toString().padStart(2, '0')}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Results List */}
      {sortedResults.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-12 text-center border border-white/20 dark:border-gray-700/20"
        >
          <FaTrophy className="text-6xl text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-2">
            لا توجد نتائج بعد
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            النتائج ستظهر هنا عندما ينهي الطلاب الاختبار
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 dark:border-gray-700/20"
        >
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <FaTrophy className="text-yellow-500" />
            ترتيب النتائج
          </h2>

          <div className="space-y-3">
            {sortedResults.map((result, index) => {
              const isTopThree = index < 3;
              const medalColors = ['text-yellow-500', 'text-gray-400', 'text-orange-600'];
              const medalEmojis = ['🥇', '🥈', '🥉'];

              return (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                    isTopThree
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-300 dark:border-yellow-700'
                      : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex-shrink-0 w-12 text-center">
                      {isTopThree ? (
                        <span className="text-3xl">{medalEmojis[index]}</span>
                      ) : (
                        <span className="text-xl font-bold text-gray-600 dark:text-gray-400">
                          #{index + 1}
                        </span>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-lg text-gray-800 dark:text-white">
                        {result.playerName || 'مجهول'}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                        <span>{result.correctAnswers}/{result.totalQuestions} إجابة صحيحة</span>
                        <span>•</span>
                        <span>{result.timeSpent} ثانية</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-3xl font-bold ${isTopThree ? medalColors[index] : 'text-gray-800 dark:text-white'}`}>
                      {result.percentage}%
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(result.submittedAt || '').toLocaleTimeString('ar')}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

