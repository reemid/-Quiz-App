import type { Question, ProcessedQuestion, QuizSettings } from '../types/quiz.types';
import { processQuestion } from '../utils/helpers';

const API_BASE_URL = 'https://opentdb.com/api.php';

export interface ApiResponse {
  response_code: number;
  results: Question[];
}

/**
 * Fetch categories from Open Trivia DB
 * TODO: add caching to avoid fetching every time
 */
export async function fetchCategories(): Promise<Array<{ id: number; name: string }>> {
  try {
    const response = await fetch('https://opentdb.com/api_category.php');
    const data = await response.json();
    return data.trivia_categories || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    // return empty array if fetch fails - maybe show error message to user later
    return [];
  }
}

/**
 * Fetch questions from Open Trivia DB
 * Note: API sometimes returns less questions than requested, need to handle that
 */
export async function fetchQuestions(
  settings: QuizSettings
): Promise<ProcessedQuestion[]> {
  try {
    const params = new URLSearchParams({
      amount: settings.amount.toString(),
      category: settings.category.toString(),
      difficulty: settings.difficulty,
      type: 'multiple', // only multiple choice for now
    });

    const response = await fetch(`${API_BASE_URL}?${params}`);
    const data: ApiResponse = await response.json();

    if (data.response_code !== 0) {
      // response_code 1 = no results, 2 = invalid params, etc
      throw new Error('Failed to fetch questions');
    }

    return data.results.map(processQuestion);
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error; // let the caller handle the error
  }
}

/**
 * Fetch random questions (no category)
 */
export async function fetchRandomQuestions(
  amount: number,
  difficulty: 'easy' | 'medium' | 'hard'
): Promise<ProcessedQuestion[]> {
  try {
    const params = new URLSearchParams({
      amount: amount.toString(),
      difficulty,
      type: 'multiple',
    });

    const response = await fetch(`${API_BASE_URL}?${params}`);
    const data: ApiResponse = await response.json();

    if (data.response_code !== 0) {
      throw new Error('Failed to fetch questions');
    }

    return data.results.map(processQuestion);
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
}


