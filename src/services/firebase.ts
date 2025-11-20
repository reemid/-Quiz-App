// Firebase service for sharing quizzes and results
// Using Firebase Realtime Database

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, push, onValue } from 'firebase/database';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCXRRN3lxEm5AD0EO2VxxIUQLsNMUYVZcI",
  authDomain: "quizapp-184ae.firebaseapp.com",
  databaseURL: "https://quizapp-184ae-default-rtdb.firebaseio.com",
  projectId: "quizapp-184ae",
  storageBucket: "quizapp-184ae.firebasestorage.app",
  messagingSenderId: "1050239485808",
  appId: "1:1050239485808:web:db5b60f97f3e24b71471b5",
  measurementId: "G-Y65E221W0C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Initialize Analytics (optional - only if you want analytics)
// Check if analytics is supported before initializing
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      getAnalytics(app);
    }
  }).catch(() => {
    // Analytics not supported, continue without it
  });
}

// Firebase Service
class FirebaseService {
  // Save quiz to Firebase
  async saveQuiz(quiz: any): Promise<string> {
    const quizId = quiz.id;
    
    try {
      // Save quiz by ID
      await set(ref(database, `quizzes/${quizId}`), quiz);
      
      // Also save by code for easy lookup
      if (quiz.code) {
        await set(ref(database, `codes/${quiz.code}`), quizId);
      }
      
      return quizId;
    } catch (error) {
      console.error('Error saving quiz:', error);
      throw error;
    }
  }

  // Get quiz by ID
  async getQuizById(quizId: string): Promise<any | null> {
    try {
      const snapshot = await get(ref(database, `quizzes/${quizId}`));
      return snapshot.exists() ? snapshot.val() : null;
    } catch (error) {
      console.error('Error getting quiz:', error);
      return null;
    }
  }

  // Get quiz by code (like Kahoot)
  async getQuizByCode(code: string): Promise<any | null> {
    try {
      // First get quiz ID from codes
      const codeSnapshot = await get(ref(database, `codes/${code}`));
      if (!codeSnapshot.exists()) {
        return null;
      }
      
      const quizId = codeSnapshot.val();
      // Then get the actual quiz
      return this.getQuizById(quizId);
    } catch (error) {
      console.error('Error getting quiz by code:', error);
      return null;
    }
  }

  // Save quiz result
  async saveResult(quizId: string, result: any): Promise<void> {
    try {
      const resultId = `${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      const resultData = {
        ...result,
        id: resultId,
      };
      
      console.log('Saving result to Firebase:', `results/${quizId}`, resultData);
      await push(ref(database, `results/${quizId}`), resultData);
      console.log('✅ Result saved successfully!');
    } catch (error) {
      console.error('❌ Error saving result:', error);
      throw error;
    }
  }

  // Get all results for a quiz
  async getQuizResults(quizId: string): Promise<any[]> {
    try {
      console.log('Fetching results for quiz:', quizId);
      const snapshot = await get(ref(database, `results/${quizId}`));
      
      if (!snapshot.exists()) {
        console.log('No results found for quiz:', quizId);
        return [];
      }
      
      const results = snapshot.val();
      console.log('Raw results from Firebase:', results);
      
      // Convert object to array
      const resultsArray = Object.values(results);
      console.log('Converted results array:', resultsArray.length, 'results');
      
      return resultsArray;
    } catch (error) {
      console.error('❌ Error getting results:', error);
      return [];
    }
  }

  // Generate unique code (6 digits like Kahoot)
  generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Check if code exists
  async codeExists(code: string): Promise<boolean> {
    try {
      const snapshot = await get(ref(database, `codes/${code}`));
      return snapshot.exists();
    } catch (error) {
      console.error('Error checking code:', error);
      return false;
    }
  }

  // Listen to results in real-time (optional - for live updates)
  subscribeToResults(quizId: string, callback: (results: any[]) => void): () => void {
    const resultsRef = ref(database, `results/${quizId}`);
    
    const unsubscribe = onValue(resultsRef, (snapshot) => {
      if (snapshot.exists()) {
        const results = snapshot.val();
        callback(Object.values(results));
      } else {
        callback([]);
      }
    });

    // Return unsubscribe function
    return () => unsubscribe();
  }
}

export const firebaseService = new FirebaseService();

