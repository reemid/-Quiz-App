import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useQuizStore } from '../store/quizStore';
import { useTimer } from '../hooks/useTimer';
import { useKeyboard } from '../hooks/useKeyboard';
import { playSound } from '../utils/sounds';
import { vibrateSuccess, vibrateError, vibrateClick } from '../utils/haptic';
import QuestionCard from '../components/Quiz/QuestionCard';
import AnswerOption from '../components/Quiz/AnswerOption';
import Timer from '../components/Quiz/Timer';
import ProgressBar from '../components/Quiz/ProgressBar';

export default function QuizPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    questions,
    currentQuestionIndex,
    answers,
    isQuizActive,
    startQuiz,
    selectAnswer,
    nextQuestion,
    finishQuiz,
  } = useQuizStore();

  const [answered, setAnswered] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = answers[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  // Define handleAnswerSelect first (used by handleTimeUp and onClick)
  const handleAnswerSelect = (answer: string, optionIndex?: number) => {
    if (answered) return; // prevent double selection
    if (!currentQuestion) return; // safety check

    selectAnswer(currentQuestionIndex, answer);
    const isCorrect = answer === currentQuestion.correct_answer;
    
    // play sound and haptic feedback based on answer
    if (isCorrect) {
      playSound('correct');
      vibrateSuccess();
    } else {
      playSound('wrong');
      vibrateError();
    }

    setAnswered(true);
    setShowNext(true);
    if (optionIndex !== undefined) {
      setSelectedOptionIndex(optionIndex); // highlight selected option
    }
  };

  // Define handleTimeUp before using it
  const handleTimeUp = () => {
    if (!answered) {
      playSound('timeup');
      handleAnswerSelect(''); // empty string means no answer selected
    }
  };

  const { timeLeft, reset } = useTimer({
    initialTime: 60,
    isActive: isQuizActive && !answered,
    onTimeUp: handleTimeUp,
  });

  useEffect(() => {
    // Don't redirect immediately if questions are empty - might be loading from Firebase
    // The loading state in render will handle this
    if (questions.length === 0) {
      return; // Wait for questions to load
    }

    if (!isQuizActive) {
      startQuiz();
    }

    setAnswered(false);
    setShowNext(false);
    setSelectedOptionIndex(null);
    reset(60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, questions.length, isQuizActive, startQuiz]);


  // Keyboard navigation
  useKeyboard({
    onArrowDown: () => {
      if (!answered && currentQuestion) {
        const currentIndex = selectedOptionIndex ?? -1;
        const nextIndex = Math.min(currentIndex + 1, currentQuestion.answers.length - 1);
        setSelectedOptionIndex(nextIndex);
        playSound('click');
        vibrateClick();
      }
    },
    onArrowUp: () => {
      if (!answered && currentQuestion) {
        const currentIndex = selectedOptionIndex ?? 0;
        const prevIndex = Math.max(currentIndex - 1, 0);
        setSelectedOptionIndex(prevIndex);
        playSound('click');
        vibrateClick();
      }
    },
    onEnter: () => {
      if (!answered && selectedOptionIndex !== null && currentQuestion) {
        const answer = currentQuestion.answers[selectedOptionIndex];
        handleAnswerSelect(answer, selectedOptionIndex);
      } else if (showNext) {
        handleNext();
      }
    },
    enabled: isQuizActive,
  });

  function handleNext() {
    if (isLastQuestion) {
      finishQuiz(); // calculate results
      navigate('/results');
    } else {
      nextQuestion(); // move to next question
    }
  }

  // Show loading if questions are being loaded (for custom quizzes from Firebase)
  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل الاختبار...</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 flex justify-between items-center">
        <Timer timeLeft={timeLeft} />
        <ProgressBar
          current={currentQuestionIndex + 1}
          total={questions.length}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <QuestionCard
            question={currentQuestion.question}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
          />

          <div className="space-y-4 mb-6">
            {/* Render all answer options */}
            {currentQuestion.answers.map((answer, index) => (
              <AnswerOption
                key={index}
                answer={answer}
                index={index}
                isSelected={selectedAnswer === answer || selectedOptionIndex === index}
                isCorrect={
                  answered
                    ? answer === currentQuestion.correct_answer
                    : null
                }
                isAnswered={answered}
                onClick={() => handleAnswerSelect(answer, index)}
              />
            ))}
          </div>

          {showNext && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                {isLastQuestion ? t('quiz.finish') : t('quiz.next')}
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

