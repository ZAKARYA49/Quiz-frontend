/**
 * Quiz application type definitions
 */

export type QuestionType = 'truefalse' | 'single' | 'multiple';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface Choice {
  text: string;
  correct: boolean;
}

export interface Question {
  text: string;
  type: QuestionType;
  score: number;
  choices: Choice[];
}

export interface QuizData {
  title: string;
  level: DifficultyLevel;
  description: string;
  questions: Question[];
}

export interface UserAnswer {
  questionIndex: number;
  selectedChoices: number[]; // Indices of selected choices
}

export interface QuizResult {
  questionIndex: number;
  question: Question;
  userAnswers: number[];
  correctAnswers: number[];
  isCorrect: boolean;
  earnedScore: number;
}

export interface QuizConfig {
  enableTimer?: boolean;
  timerDuration?: number; // in seconds
  showImmediateFeedback?: boolean;
}
