import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Confetti from 'react-confetti';
import { FaHome, FaRedo, FaChartBar, FaShare } from 'react-icons/fa';
import { useQuizStore } from '../store/quizStore';
import ScoreDisplay from '../components/Results/ScoreDisplay';
import { playSound } from '../utils/sounds';
import { firebaseService } from '../services/firebase';

export default function ResultsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { result, resetQuiz, isCustomQuiz } = useQuizStore();
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    if (!result) {
      navigate('/');
      return;
    }

    // Show confetti for excellent results (90%+)
    // 5 seconds should be enough, don't want to overdo it
    if (result.percentage >= 90) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
      playSound('success'); // celebrate!
    }

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [result, navigate]);

  if (!result) {
    return null;
  }

  const handleRetry = () => {
    resetQuiz();
    navigate('/quiz');
  };

  const handleNewQuiz = () => {
    resetQuiz();
    navigate('/');
  };

  const handleShare = async () => {
    if (!result) return;

    playSound('click');
    const shareText = `🎯 حصلت على ${result.score}/${result.totalQuestions} في Quiz App! النسبة: ${result.percentage}%`;
    const shareUrl = window.location.origin;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'نتيجة Quiz App',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        // User cancelled or error - that's ok, fail silently
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      const fullText = `${shareText}\n${shareUrl}`;
      navigator.clipboard.writeText(fullText);
      alert(t('results.shareCopied') || 'تم نسخ النتيجة!');
    }
  };

  // Save result to Firebase if it's a custom quiz
  useEffect(() => {
    const saveResultToFirebase = async () => {
      if (!result || !isCustomQuiz) {
        console.log('Not saving result - result:', !!result, 'isCustomQuiz:', isCustomQuiz);
        return;
      }

      const store = useQuizStore.getState();
      const customQuizId = store.customQuizId;
      console.log('Attempting to save result - customQuizId:', customQuizId);
      
      if (!customQuizId) {
        console.warn('No customQuizId found, cannot save result');
        return;
      }

      const playerName = localStorage.getItem('currentPlayerName') || 'مجهول';
      console.log('Saving result for player:', playerName, 'Quiz ID:', customQuizId);
      
      try {
        const resultData = {
          ...result,
          playerName,
          quizId: customQuizId,
          submittedAt: new Date().toISOString(),
        };
        
        console.log('Result data to save:', resultData);
        await firebaseService.saveResult(customQuizId, resultData);
        console.log('✅ Result saved successfully to Firebase!', customQuizId);
      } catch (error) {
        console.error('❌ Error saving result:', error);
        alert('حدث خطأ في حفظ النتيجة. تحقق من Console للمزيد من التفاصيل.');
      }
    };

    if (result) {
      saveResultToFirebase();
    }
  }, [result, isCustomQuiz]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl relative">
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
          {t('results.title')}
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          {isCustomQuiz ? t('results.thanks') : t('results.completed')}
        </p>
      </motion.div>

      <ScoreDisplay result={result} />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/review')}
          className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(6, 182, 212, 0.4)',
          }}
        >
          <span>📖</span>
          <span>مراجعة</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleShare}
          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(139, 92, 246, 0.4)',
          }}
        >
          <FaShare />
          <span>{t('results.share') || 'مشاركة'}</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNewQuiz}
          className="bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(59, 130, 246, 0.4)',
          }}
        >
          <FaHome />
          <span>{t('results.home')}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRetry}
          className="bg-gradient-to-r from-green-500 via-teal-500 to-cyan-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-green-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(16, 185, 129, 0.4)',
          }}
        >
          <FaRedo />
          <span>{t('results.retry')}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/')}
          className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold shadow-2xl hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20"
          style={{
            boxShadow: '0 10px 40px rgba(249, 115, 22, 0.4)',
          }}
        >
          <FaChartBar />
          <span>{t('results.newQuiz')}</span>
        </motion.button>
      </div>
    </div>
  );
}


