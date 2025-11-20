import { useTranslation } from 'react-i18next';

interface QuestionCountSelectorProps {
  questionCount: number;
  onSelectCount: (count: number) => void;
}

const questionCounts = [5, 10, 15, 20];

export default function QuestionCountSelector({
  questionCount,
  onSelectCount,
}: QuestionCountSelectorProps) {
  const { t } = useTranslation();

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {t('home.questionCount')}
      </label>
      <div className="grid grid-cols-4 gap-3">
        {questionCounts.map((count) => (
          <button
            key={count}
            onClick={() => onSelectCount(count)}
            className={`py-3 px-4 rounded-lg font-semibold transition-all ${
              questionCount === count
                ? 'bg-blue-500 text-white shadow-lg scale-105'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {count}
          </button>
        ))}
      </div>
    </div>
  );
}


