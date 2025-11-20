import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash, FaSave, FaArrowLeft, FaCopy, FaUsers } from 'react-icons/fa';
import { useQuizStore } from '../store/quizStore';
import type { CustomQuiz, ProcessedQuestion } from '../types/quiz.types';
import { generateId, shuffleArray } from '../utils/helpers';
import { firebaseService } from '../services/firebase';

export default function CreateQuizPage() {
  const navigate = useNavigate();
  const { saveCustomQuiz, customQuizzes } = useQuizStore();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<ProcessedQuestion[]>([
    {
      question: '',
      correct_answer: '',
      incorrect_answers: ['', '', ''],
      answers: ['', '', '', ''],
      type: 'multiple',
    },
  ]);

  const addQuestion = () => {
    // Add a new empty question to the list
    setQuestions([
      ...questions,
      {
        question: '',
        correct_answer: '',
        incorrect_answers: ['', '', ''],
        answers: ['', '', '', ''],
        type: 'multiple',
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    // Don't allow removing the last question
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: string, value: string) => {
    const updated = [...questions];
    if (field === 'question') {
      updated[index].question = value;
    } else if (field === 'correct_answer') {
      updated[index].correct_answer = value;
      // Update answers array - correct answer is always first (will be shuffled later)
      updated[index].answers[0] = value;
    } else if (field.startsWith('incorrect_')) {
      const incorrectIndex = parseInt(field.split('_')[1]);
      updated[index].incorrect_answers[incorrectIndex] = value;
      updated[index].answers[incorrectIndex + 1] = value;
    }
    setQuestions(updated);
  };

  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  const handleSave = async () => {
    if (!title.trim()) {
      alert('يرجى إدخال عنوان للاختبار');
      return;
    }

    const validQuestions = questions.filter(
      (q) =>
        q.question.trim() &&
        q.correct_answer.trim() &&
        q.incorrect_answers.every((ans) => ans.trim())
    );

    if (validQuestions.length === 0) {
      alert('يرجى إضافة سؤال واحد على الأقل');
      return;
    }

    // Generate unique code (like Kahoot)
    let code: string;
    let codeExists = true;
    let attempts = 0;
    const maxAttempts = 10; // Prevent infinite loop
    
    while (codeExists && attempts < maxAttempts) {
      code = firebaseService.generateCode();
      codeExists = await firebaseService.codeExists(code);
      attempts++;
    }
    
    if (attempts >= maxAttempts) {
      alert('حدث خطأ في توليد الكود. يرجى المحاولة مرة أخرى.');
      return;
    }

    const quiz: CustomQuiz = {
      id: generateId(),
      title,
      questions: validQuestions.map((q) => ({
        ...q,
        answers: shuffleArray([q.correct_answer, ...q.incorrect_answers]),
      })),
      createdAt: new Date().toISOString(),
      code: code!,
      isPublic: true, // All quizzes are public for now
    };

    // Save locally
    saveCustomQuiz(quiz);
    
    // Save to Firebase (for sharing)
    try {
      await firebaseService.saveQuiz(quiz);
      setGeneratedCode(code!);
      
      // Copy code to clipboard
      navigator.clipboard.writeText(code!);
    } catch (error) {
      console.error('Error saving quiz to Firebase:', error);
      alert('تم حفظ الاختبار محلياً، لكن حدث خطأ في حفظه للشبكة');
    }
  };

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
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 mb-6 border border-white/20 dark:border-gray-700/20"
      >
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          إنشاء اختبار مخصص
        </h1>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            عنوان الاختبار
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: اختبار في الرياضيات"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-6">
          {questions.map((question, qIndex) => (
            <div
              key={qIndex}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  سؤال {qIndex + 1}
                </h3>
                {questions.length > 1 && (
                  <button
                    onClick={() => removeQuestion(qIndex)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    السؤال
                  </label>
                  <input
                    type="text"
                    value={question.question}
                    onChange={(e) =>
                      updateQuestion(qIndex, 'question', e.target.value)
                    }
                    placeholder="اكتب السؤال هنا..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الإجابة الصحيحة
                  </label>
                  <input
                    type="text"
                    value={question.correct_answer}
                    onChange={(e) =>
                      updateQuestion(qIndex, 'correct_answer', e.target.value)
                    }
                    placeholder="الإجابة الصحيحة"
                    className="w-full px-4 py-3 border border-green-300 dark:border-green-600 rounded-lg bg-green-50 dark:bg-green-900/20 text-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الإجابات الخاطئة
                  </label>
                  <div className="space-y-2">
                    {question.incorrect_answers.map((answer, aIndex) => (
                      <input
                        key={aIndex}
                        type="text"
                        value={answer}
                        onChange={(e) =>
                          updateQuestion(
                            qIndex,
                            `incorrect_${aIndex}`,
                            e.target.value
                          )
                        }
                        placeholder={`إجابة خاطئة ${aIndex + 1}`}
                        className="w-full px-4 py-3 border border-red-300 dark:border-red-600 rounded-lg bg-red-50 dark:bg-red-900/20 text-gray-800 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={addQuestion}
          className="mt-6 w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all flex items-center justify-center gap-2"
        >
          <FaPlus />
          <span>إضافة سؤال</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          className="mt-6 w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
        >
          <FaSave />
          <span>حفظ الاختبار</span>
        </motion.button>
      </motion.div>

      {/* Show generated code after saving */}
      {generatedCode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-2xl p-8 border border-white/20"
        >
          <div className="text-center text-white">
            <FaUsers className="text-5xl mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">تم إنشاء الاختبار بنجاح! 🎉</h2>
            <p className="text-green-100 mb-6">شارك هذا الكود مع الطلاب للانضمام:</p>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 mb-6">
              <p className="text-sm text-green-100 mb-2">كود الاختبار</p>
              <div className="flex items-center justify-center gap-4">
                <span className="text-6xl font-bold tracking-widest">{generatedCode}</span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    navigator.clipboard.writeText(generatedCode);
                    alert('تم نسخ الكود!');
                  }}
                  className="p-3 bg-white/30 rounded-lg hover:bg-white/40 transition-all"
                >
                  <FaCopy className="text-2xl" />
                </motion.button>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const shareUrl = `${window.location.origin}/join-quiz?code=${generatedCode}`;
                  navigator.clipboard.writeText(shareUrl);
                  alert('تم نسخ رابط الانضمام!');
                }}
                className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-lg font-semibold transition-all"
              >
                نسخ رابط الانضمام
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const quiz = customQuizzes.find(q => q.code === generatedCode);
                  if (quiz) {
                    navigate(`/quiz-results/${quiz.id}`);
                  } else {
                    // Try to get from Firebase
                    firebaseService.getQuizByCode(generatedCode).then(quiz => {
                      if (quiz) {
                        navigate(`/quiz-results/${quiz.id}`);
                      }
                    });
                  }
                }}
                className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-lg font-semibold transition-all"
              >
                عرض النتائج
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setGeneratedCode(null);
                  navigate('/my-quizzes');
                }}
                className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-lg font-semibold transition-all"
              >
                العودة
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

