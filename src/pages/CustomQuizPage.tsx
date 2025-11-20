import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuizStore } from '../store/quizStore';
import QuizPage from './QuizPage';
import { firebaseService } from '../services/firebase';

export default function CustomQuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { getCustomQuiz, setCustomQuiz } = useQuizStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQuiz = async () => {
      if (!quizId) {
        navigate('/');
        return;
      }

      setLoading(true);

      try {
        // First try to get from local storage (if user created it)
        let quiz = getCustomQuiz(quizId);
        const isCreator = !!quiz; // Check if user created this quiz (before fetching from Firebase)
        
        // If not found locally, try to get from Firebase
        if (!quiz) {
          console.log('Quiz not found locally, fetching from Firebase...', quizId);
          try {
            quiz = await firebaseService.getQuizById(quizId);
            console.log('Quiz fetched from Firebase:', quiz ? 'Found' : 'Not found');
          } catch (error) {
            console.error('Error loading quiz from Firebase:', error);
          }
        }

        if (!quiz) {
          console.error('Quiz not found:', quizId);
          alert('الاختبار غير موجود. تأكد من أنك أدخلت الكود الصحيح أو أن الاختبار موجود في Firebase.');
          navigate('/join-quiz');
          return;
        }

        // Check if player name exists - if not, redirect to join page
        const playerName = localStorage.getItem(`playerName_${quizId}`);
        
        // If no player name and user didn't create the quiz, redirect to join page
        if (!playerName && !isCreator) {
          console.log('No player name found, redirecting to join page with code:', quiz.code);
          if (quiz.code) {
            navigate(`/join-quiz?code=${quiz.code}`);
          } else {
            navigate('/join-quiz');
          }
          setLoading(false);
          return;
        }

        // Store player name if exists
        if (playerName) {
          localStorage.setItem('currentPlayerName', playerName);
        } else if (isCreator) {
          // If creator, use a default name
          localStorage.setItem('currentPlayerName', 'المعلم');
        }

        console.log('Setting quiz in store:', quiz.id, 'Questions:', quiz.questions?.length);
        setCustomQuiz(quiz);
        setLoading(false);
      } catch (error) {
        console.error('Unexpected error loading quiz:', error);
        alert('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
        navigate('/');
        setLoading(false);
      }
    };

    loadQuiz();
  }, [quizId, getCustomQuiz, setCustomQuiz, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل الاختبار...</p>
        </div>
      </div>
    );
  }

  return <QuizPage />;
}


