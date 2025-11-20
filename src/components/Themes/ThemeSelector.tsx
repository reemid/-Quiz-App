import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPalette } from 'react-icons/fa';

type Theme = 'default' | 'ocean' | 'forest' | 'space' | 'neon';

const themes: { name: Theme; label: string; colors: string[] }[] = [
  { name: 'default', label: 'افتراضي', colors: ['from-blue-50', 'via-white', 'to-purple-50'] },
  { name: 'ocean', label: 'محيط', colors: ['from-cyan-50', 'via-blue-50', 'to-teal-50'] },
  { name: 'forest', label: 'غابة', colors: ['from-green-50', 'via-emerald-50', 'to-lime-50'] },
  { name: 'space', label: 'فضاء', colors: ['from-indigo-900', 'via-purple-900', 'to-pink-900'] },
  { name: 'neon', label: 'نيون', colors: ['from-pink-900', 'via-purple-900', 'to-cyan-900'] },
];

export default function ThemeSelector() {
  const [currentTheme, setCurrentTheme] = useState<Theme>('default');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setCurrentTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  const applyTheme = (theme: Theme) => {
    const themeConfig = themes.find((t) => t.name === theme);
    if (themeConfig) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
    }
  };

  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme);
    applyTheme(theme);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
        aria-label="Select theme"
      >
        <FaPalette className="text-purple-500 text-xl" />
      </motion.button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-16 left-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-4 border border-gray-200 dark:border-gray-700 min-w-[200px]"
        >
          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            اختر الثيم
          </div>
          <div className="space-y-2">
            {themes.map((theme) => (
              <motion.button
                key={theme.name}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleThemeChange(theme.name)}
                className={`w-full p-2 rounded-lg text-right transition-all ${
                  currentTheme === theme.name
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {theme.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

