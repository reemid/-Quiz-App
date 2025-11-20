import { useTranslation } from 'react-i18next';

interface CategorySelectorProps {
  categories: Array<{ id: number; name: string }>;
  selectedCategory: number;
  onSelectCategory: (categoryId: number) => void;
  loading: boolean;
}

export default function CategorySelector({
  categories,
  selectedCategory,
  onSelectCategory,
  loading,
}: CategorySelectorProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('home.category')}
        </label>
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-12 rounded-lg"></div>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {t('home.category')}
      </label>
      <select
        value={selectedCategory}
        onChange={(e) => onSelectCategory(Number(e.target.value))}
        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
      >
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}


