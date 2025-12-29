import React from 'react';
import { QuizData, UserAnswer, QuizResult } from '../types/quiz.types';

interface ResultsProps {
  quizData: QuizData;
  userAnswers: UserAnswer[];
  onRestart: () => void;
  onBackToUpload?: () => void;
}

/**
 * Results Component
 * Displays quiz results with score breakdown and detailed feedback
 */
const Results: React.FC<ResultsProps> = ({ quizData, userAnswers, onRestart, onBackToUpload }) => {
  /**
   * Calculate quiz results
   */
  const calculateResults = (): {
    results: QuizResult[];
    totalScore: number;
    maxScore: number;
    percentage: number;
  } => {
    let totalScore = 0;
    const maxScore = quizData.questions.reduce((sum, q) => sum + q.score, 0);

    const results: QuizResult[] = quizData.questions.map((question, qIndex) => {
      const userAnswer = userAnswers.find((ans) => ans.questionIndex === qIndex);
      const userSelectedIndices = userAnswer?.selectedChoices || [];
      const correctIndices = question.choices
        .map((choice, idx) => (choice.correct ? idx : -1))
        .filter((idx) => idx !== -1);

      // Check if answer is correct
      const isCorrect =
        userSelectedIndices.length === correctIndices.length &&
        userSelectedIndices.every((idx) => correctIndices.includes(idx)) &&
        correctIndices.every((idx) => userSelectedIndices.includes(idx));

      const earnedScore = isCorrect ? question.score : 0;
      totalScore += earnedScore;

      return {
        questionIndex: qIndex,
        question,
        userAnswers: userSelectedIndices,
        correctAnswers: correctIndices,
        isCorrect,
        earnedScore,
      };
    });

    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    return { results, totalScore, maxScore, percentage };
  };

  const { results, totalScore, maxScore, percentage } = calculateResults();

  /**
   * Get performance message based on percentage
   */
  const getPerformanceMessage = (percent: number): { message: string; emoji: string } => {
    if (percent >= 90) return { message: 'Outstanding! 🌟', emoji: '🎉' };
    if (percent >= 75) return { message: 'Great Job! 👏', emoji: '😊' };
    if (percent >= 60) return { message: 'Good Work! 👍', emoji: '🙂' };
    if (percent >= 40) return { message: 'Keep Practicing! 💪', emoji: '😐' };
    return { message: 'Keep Trying! 📚', emoji: '😔' };
  };

  const { message: performanceMessage, emoji: performanceEmoji } = getPerformanceMessage(percentage);

  /**
   * Get color classes based on percentage
   */
  const getScoreColor = (percent: number): string => {
    if (percent >= 75) return 'text-green-600';
    if (percent >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  /**
   * Format question type for display
   */
  const formatQuestionType = (type: string): string => {
    switch (type) {
      case 'truefalse':
        return 'True/False';
      case 'single':
        return 'Single Choice';
      case 'multiple':
        return 'Multiple Choice';
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-xl mx-auto">
        {/* Results Card - Modern Sleek Design */}
        <div className="glass rounded-3xl shadow-2xl p-6 mb-6 animate-fadeIn overflow-hidden relative">
          {/* Decorative gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-cyan-500/5 to-transparent pointer-events-none"></div>
          
          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform">
                <span className="text-4xl">{performanceEmoji}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">Quiz Complete!</h1>
              <p className="text-sm text-gray-500">{quizData.title}</p>
            </div>

            {/* Score Display - Centered with Circle */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-4">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#e5e7eb"
                    strokeWidth="7"
                    fill="transparent"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="url(#progressGradient)"
                    strokeWidth="7"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - percentage / 100)}`}
                    className="transition-all duration-1000 ease-out"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={percentage >= 75 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444'} />
                      <stop offset="100%" stopColor={percentage >= 75 ? '#06b6d4' : percentage >= 50 ? '#eab308' : '#dc2626'} />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-3xl font-bold ${getScoreColor(percentage)}`}>{percentage}%</span>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Your Score</p>
                <p className={`text-4xl font-bold ${getScoreColor(percentage)} mb-2`}>
                  {totalScore}<span className="text-xl text-gray-400 font-normal">/{maxScore}</span>
                </p>
                <p className="text-lg font-semibold gradient-text">{performanceMessage}</p>
              </div>
            </div>

            {/* Stats - Horizontal Cards */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-center shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{results.filter((r) => r.isCorrect).length}</div>
                <div className="text-xs text-emerald-50 font-medium uppercase tracking-wide">Correct</div>
              </div>
              
              <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl p-4 text-center shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{results.filter((r) => !r.isCorrect).length}</div>
                <div className="text-xs text-rose-50 font-medium uppercase tracking-wide">Incorrect</div>
              </div>
              
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-4 text-center shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{quizData.questions.length}</div>
                <div className="text-xs text-blue-50 font-medium uppercase tracking-wide">Questions</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onRestart}
                className="btn-gradient text-white px-5 py-3 rounded-xl font-semibold shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Restart Quiz
              </button>
              
              {onBackToUpload && (
                <button
                  onClick={onBackToUpload}
                  className="bg-white text-gray-700 px-5 py-3 rounded-xl font-semibold border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg transform hover:scale-105"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Load New Quiz
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Results */}
        <div className="space-y-4 animate-slideUp" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Detailed Results
          </h2>

          {results.map((result, index) => (
            <div
              key={index}
              className={`glass rounded-2xl shadow-soft p-6 border-l-4 transition-all duration-300 hover:shadow-soft-lg ${
                result.isCorrect ? 'border-green-500' : 'border-red-500'
              }`}
            >
              {/* Question Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    result.isCorrect ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {result.isCorrect ? (
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Question {index + 1}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {formatQuestionType(result.question.type)} • {result.earnedScore}/
                      {result.question.score} points
                    </p>
                  </div>
                </div>
              </div>

              {/* Question Text */}
              <p className="text-gray-800 font-medium mb-4">{result.question.text}</p>

              {/* Answer Choices */}
              <div className="space-y-2">
                {result.question.choices.map((choice, choiceIndex) => {
                  const isCorrect = result.correctAnswers.includes(choiceIndex);
                  const isUserSelected = result.userAnswers.includes(choiceIndex);

                  return (
                    <div
                      key={choiceIndex}
                      className={`p-3 rounded-xl border-2 transition-all duration-200 ${
                        isCorrect
                          ? 'bg-green-50 border-green-300'
                          : isUserSelected
                          ? 'bg-red-50 border-red-300'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            isCorrect ? 'bg-green-500' : isUserSelected ? 'bg-red-500' : 'bg-gray-300'
                          }`}>
                            {isCorrect ? (
                              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : isUserSelected ? (
                              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                            )}
                          </div>
                          <span
                            className={`${
                              isCorrect
                                ? 'text-green-800 font-medium'
                                : isUserSelected
                                ? 'text-red-800'
                                : 'text-gray-600'
                            }`}
                          >
                            {choice.text}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {isCorrect && (
                            <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full font-medium">
                              Correct
                            </span>
                          )}
                          {isUserSelected && !isCorrect && (
                            <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded-full font-medium">
                              Your Answer
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Feedback */}
              {!result.isCorrect && result.userAnswers.length === 0 && (
                <div className="mt-4 p-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl flex items-center gap-2">
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-sm text-amber-800">No answer was provided for this question.</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Score Breakdown */}
        <div className="glass rounded-2xl shadow-soft-lg p-6 mt-8 animate-slideUp" style={{ animationDelay: '0.2s' }}>
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Score Breakdown by Question Type
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['truefalse', 'single', 'multiple'].map((type) => {
              const typeResults = results.filter((r) => r.question.type === type);
              if (typeResults.length === 0) return null;

              const typeScore = typeResults.reduce((sum, r) => sum + r.earnedScore, 0);
              const typeMax = typeResults.reduce((sum, r) => sum + r.question.score, 0);
              const typePercentage = typeMax > 0 ? Math.round((typeScore / typeMax) * 100) : 0;

              const typeColors = {
                truefalse: { bg: 'bg-gradient-to-br from-blue-50 to-sky-50', border: 'border-blue-200', text: 'text-blue-600' },
                single: { bg: 'bg-gradient-to-br from-green-50 to-emerald-50', border: 'border-green-200', text: 'text-green-600' },
                multiple: { bg: 'bg-gradient-to-br from-purple-50 to-fuchsia-50', border: 'border-purple-200', text: 'text-purple-600' }
              };

              const colors = typeColors[type as keyof typeof typeColors];

              return (
                <div
                  key={type}
                  className={`p-5 rounded-xl ${colors.bg} border ${colors.border} transition-all duration-300 hover:shadow-soft`}
                >
                  <h4 className={`font-semibold ${colors.text} mb-2 text-sm uppercase tracking-wider`}>
                    {formatQuestionType(type)}
                  </h4>
                  <p className="text-3xl font-bold text-gray-800">
                    {typeScore}<span className="text-lg text-gray-400">/{typeMax}</span>
                  </p>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        type === 'truefalse' ? 'bg-blue-500' : type === 'single' ? 'bg-green-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${typePercentage}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{typePercentage}% correct</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {typeResults.filter((r) => r.isCorrect).length}/{typeResults.length} questions
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="flex justify-center gap-4 flex-wrap mt-8 animate-slideUp" style={{ animationDelay: '0.3s' }}>
          <button
            onClick={onRestart}
            className="btn-gradient text-white px-8 py-3 rounded-xl font-semibold shadow-soft hover:shadow-glow transition-all duration-300 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Take Quiz Again
          </button>
          
          {onBackToUpload && (
            <button
              onClick={onBackToUpload}
              className="glass text-gray-700 px-8 py-3 rounded-xl font-semibold border border-gray-200 hover:border-blue-300 transition-all duration-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Load New Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
