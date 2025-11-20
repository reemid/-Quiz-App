import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaGamepad, FaArrowRight } from 'react-icons/fa';
import { firebaseService } from '../services/firebase';
import { useQuizStore } from '../store/quizStore';

export default function JoinQuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setCustomQuiz } = useQuizStore();
  const [code, setCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get code from URL if exists
  useEffect(() => {
    const codeFromUrl = searchParams.get('code');
    if (codeFromUrl) {
      // Clean the code - only numbers, max 6 digits
      const cleanCode = codeFromUrl.replace(/\D/g, '').slice(0, 6);
      if (cleanCode) {
        console.log('Code found in URL:', cleanCode);
        setCode(cleanCode);
        // Auto-focus on name input since code is already filled
        setTimeout(() => {
          const nameInput = document.querySelector('input[placeholder*="اسمك"]') as HTMLInputElement;
          if (nameInput) {
            nameInput.focus();
          }
        }, 100);
      }
    }
  }, [searchParams]);

  const handleJoin = async () => {
    if (!code.trim()) {
      setError('يرجى إدخال كود الاختبار');
      return;
    }

    if (!playerName.trim()) {
      setError('يرجى إدخال اسمك');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const cleanCode = code.trim().replace(/\D/g, '').slice(0, 6);
      console.log('Joining quiz with code:', cleanCode);
      
      if (cleanCode.length !== 6) {
        setError('الكود يجب أن يكون 6 أرقام');
        setLoading(false);
        return;
      }

      // Get quiz by code (like Kahoot)
      const quiz = await firebaseService.getQuizByCode(cleanCode);
      console.log('Quiz found:', quiz ? 'Yes' : 'No');
      
      if (!quiz) {
        setError('كود الاختبار غير صحيح. يرجى التحقق من الكود والمحاولة مرة أخرى.');
        setLoading(false);
        return;
      }

      console.log('Quiz loaded successfully:', quiz.id, 'Questions:', quiz.questions?.length);

      // Save player name in localStorage for later use
      localStorage.setItem(`playerName_${quiz.id}`, playerName.trim());
      
      // Set the quiz and navigate to quiz page
      setCustomQuiz(quiz);
      navigate(`/quiz/custom/${quiz.id}`);
    } catch (err) {
      console.error('Error joining quiz:', err);
      setError('حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.');
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      handleJoin();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/20"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block mb-4"
          >
            <FaGamepad className="text-6xl text-blue-500" />
          </motion.div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            انضم للاختبار
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {code ? 'أدخل اسمك للبدء' : 'أدخل كود الاختبار واسمك للبدء'}
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              كود الاختبار (6 أرقام)
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                // Only allow numbers, max 6 digits
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(value);
                setError('');
              }}
              onKeyPress={handleKeyPress}
              placeholder="123456"
              className="w-full px-4 py-4 text-center text-3xl font-bold tracking-widest border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              maxLength={6}
              autoFocus
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
              احصل على الكود من المعلم/صانع الاختبار
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              اسمك
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                setError('');
              }}
              onKeyPress={handleKeyPress}
              placeholder="أدخل اسمك هنا..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={30}
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg"
            >
              {error}
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleJoin}
            disabled={loading || !code.trim() || !playerName.trim()}
            className="w-full bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>جاري الاتصال...</span>
              </>
            ) : (
              <>
                <span>انضم للاختبار</span>
                <FaArrowRight />
              </>
            )}
          </motion.button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
          >
            العودة للصفحة الرئيسية
          </button>
        </div>
      </motion.div>
    </div>
  );
}

