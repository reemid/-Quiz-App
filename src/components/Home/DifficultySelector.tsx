import { useTranslation } from 'react-i18next';

interface DifficultySelectorProps {
  selectedDifficulty: 'easy' | 'medium' | 'hard';
  onSelectDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
}

export default function DifficultySelector({
  selectedDifficulty,
  onSelectDifficulty,
}: DifficultySelectorProps) {
  const { t } = useTranslation();

  const difficulties = [
    { value: 'easy' as const, label: t('home.easy'), color: 'bg-green-500' },
    { value: 'medium' as const, label: t('home.medium'), color: 'bg-yellow-500' },
    { value: 'hard' as const, label: t('home.hard'), color: 'bg-red-500' },
  ];

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {t('home.difficulty')}
      </label>
      <div className="grid grid-cols-3 gap-3">
        {difficulties.map((difficulty) => (
          <button
            key={difficulty.value}
            onClick={() => onSelectDifficulty(difficulty.value)}
            className={`py-3 px-4 rounded-lg font-semibold transition-all ${
              selectedDifficulty === difficulty.value
                ? `${difficulty.color} text-white shadow-lg scale-105`
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {difficulty.label}
          </button>
        ))}
      </div>
    </div>
  );
}


