import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';
import CreateQuizPage from './pages/CreateQuizPage';
import MyQuizzesPage from './pages/MyQuizzesPage';
import CustomQuizPage from './pages/CustomQuizPage';
import ReviewPage from './pages/ReviewPage';
import JoinQuizPage from './pages/JoinQuizPage';
import QuizResultsPage from './pages/QuizResultsPage';
import DarkModeToggle from './components/DarkModeToggle';
import LanguageSwitcher from './components/LanguageSwitcher';
import SoundToggle from './components/Settings/SoundToggle';
import ThemeSelector from './components/Themes/ThemeSelector';
import Particles3D from './components/3D/Particles3D';

function App() {
  // Apply theme on mount - load saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'default';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-all duration-300 relative">
        <Particles3D />
        <DarkModeToggle />
        <LanguageSwitcher />
        <SoundToggle />
        <ThemeSelector />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/create-quiz" element={<CreateQuizPage />} />
          <Route path="/my-quizzes" element={<MyQuizzesPage />} />
          <Route path="/join-quiz" element={<JoinQuizPage />} />
          <Route path="/quiz/custom/:quizId" element={<CustomQuizPage />} />
          <Route path="/quiz-results/:quizId" element={<QuizResultsPage />} />
          <Route path="/review" element={<ReviewPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
