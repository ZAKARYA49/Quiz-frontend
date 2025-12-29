import React, { useState, useEffect } from 'react';
import { QuizData, UserAnswer, QuizConfig, Question } from '../types/quiz.types';
import Results from './Results';

interface QuizProps {
  quizData: QuizData;
  config?: QuizConfig;
  onBackToUpload?: () => void;
}

/**
 * Main Quiz Component
 * Handles quiz navigation, answer selection, and state management
 */
const Quiz: React.FC<QuizProps> = ({ quizData, config = {}, onBackToUpload }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [selectedChoices, setSelectedChoices] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(
    config.enableTimer ? config.timerDuration || 600 : null
  );
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const totalQuestions = quizData.questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  // Timer effect
  useEffect(() => {
    if (config.enableTimer && timeRemaining !== null && timeRemaining > 0 && !quizCompleted) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);

      return () => clearInterval(timer);
    } else if (timeRemaining === 0) {
      handleQuizComplete();
    }
  }, [timeRemaining, quizCompleted, config.enableTimer]);

  // Load saved answer when navigating to a question
  useEffect(() => {
    const savedAnswer = userAnswers.find((ans) => ans.questionIndex === currentQuestionIndex);
    setSelectedChoices(savedAnswer?.selectedChoices || []);
    setShowFeedback(false);
  }, [currentQuestionIndex, userAnswers]);

  /**
   * Format time remaining in MM:SS format
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Handle answer selection
   */
  const handleChoiceSelect = (choiceIndex: number) => {
    if (currentQuestion.type === 'single' || currentQuestion.type === 'truefalse') {
      // Single selection
      setSelectedChoices([choiceIndex]);
      if (config.showImmediateFeedback) {
        setShowFeedback(true);
      }
    } else {
      // Multiple selection
      setSelectedChoices((prev) => {
        if (prev.includes(choiceIndex)) {
          return prev.filter((idx) => idx !== choiceIndex);
        } else {
          return [...prev, choiceIndex];
        }
      });
    }
  };

  /**
   * Save current answer and move to next question
   */
  const handleNext = () => {
    // Save current answer
    saveCurrentAnswer();

    if (isLastQuestion) {
      handleQuizComplete();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  /**
   * Move to previous question
   */
  const handlePrevious = () => {
    saveCurrentAnswer();
    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
  };

  /**
   * Save the current question's answer
   */
  const saveCurrentAnswer = () => {
    const answerIndex = userAnswers.findIndex(
      (ans) => ans.questionIndex === currentQuestionIndex
    );

    const newAnswer: UserAnswer = {
      questionIndex: currentQuestionIndex,
      selectedChoices,
    };

    if (answerIndex >= 0) {
      // Update existing answer
      const updatedAnswers = [...userAnswers];
      updatedAnswers[answerIndex] = newAnswer;
      setUserAnswers(updatedAnswers);
    } else {
      // Add new answer
      setUserAnswers([...userAnswers, newAnswer]);
    }
  };

  /**
   * Complete the quiz and show results
   */
  const handleQuizComplete = () => {
    saveCurrentAnswer();
    setQuizCompleted(true);
  };

  /**
   * Restart the quiz
   */
  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedChoices([]);
    setQuizCompleted(false);
    setShowFeedback(false);
    if (config.enableTimer) {
      setTimeRemaining(config.timerDuration || 600);
    }
  };

  /**
   * Get background color class based on question type
   */
  const getQuestionTypeColor = (type: string): string => {
    switch (type) {
      case 'truefalse':
        return 'bg-blue-50 border-blue-200';
      case 'single':
        return 'bg-green-50 border-green-200';
      case 'multiple':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  /**
   * Get badge color based on question type
   */
  const getTypeBadgeColor = (type: string): string => {
    switch (type) {
      case 'truefalse':
        return 'bg-blue-100 text-blue-800';
      case 'single':
        return 'bg-green-100 text-green-800';
      case 'multiple':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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

  /**
   * Check if a choice is correct (for immediate feedback)
   */
  const isChoiceCorrect = (choiceIndex: number): boolean => {
    return currentQuestion.choices[choiceIndex].correct;
  };

  // Show results screen if quiz is completed
  if (quizCompleted) {
    return (
      <Results
        quizData={quizData}
        userAnswers={userAnswers}
        onRestart={handleRestart}
        onBackToUpload={onBackToUpload}
      />
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Quiz Header */}
        <div className="glass rounded-2xl shadow-soft-lg p-6 mb-6 animate-fadeIn">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-2">
                {onBackToUpload && (
                  <button
                    onClick={onBackToUpload}
                    className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-blue-100 text-gray-500 hover:text-blue-600 transition-all duration-200 flex items-center justify-center"
                    title="Back to file upload"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                  </button>
                )}
                <h1 className="text-2xl font-bold text-gray-800">{quizData.title}</h1>
              </div>
              <p className="text-gray-500 text-sm">{quizData.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm">
                {quizData.level}
              </span>
              {config.enableTimer && timeRemaining !== null && (
                <span
                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
                    timeRemaining < 60 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {formatTime(timeRemaining)}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-gray-700">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
              <span className="font-semibold text-blue-600">{Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-2.5 rounded-full transition-all duration-500 ease-out progress-animated"
                style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="glass rounded-2xl shadow-soft-lg p-8 animate-slideUp">
          {/* Question Type Badge */}
          <div className="flex justify-between items-start mb-6">
            <span
              className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold ${getTypeBadgeColor(
                currentQuestion.type
              )}`}
            >
              {formatQuestionType(currentQuestion.type)}
            </span>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-amber-100 to-orange-100 text-orange-700">
              {currentQuestion.score} {currentQuestion.score === 1 ? 'point' : 'points'}
            </span>
          </div>

          {/* Question Text */}
          <h2 className="text-xl font-semibold text-gray-800 mb-6 leading-relaxed">{currentQuestion.text}</h2>

          {/* Instruction Text */}
          {currentQuestion.type === 'multiple' && (
            <p className="text-sm text-gray-500 mb-4 italic flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Select all correct answers
            </p>
          )}

          {/* Answer Choices */}
          <div className="space-y-3">
            {currentQuestion.choices.map((choice, index) => {
              const isSelected = selectedChoices.includes(index);
              const isCorrectChoice = isChoiceCorrect(index);
              const showCorrectness = showFeedback && config.showImmediateFeedback;

              return (
                <button
                  key={index}
                  onClick={() => handleChoiceSelect(index)}
                  className={`choice-option w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? showCorrectness
                        ? isCorrectChoice
                          ? 'bg-green-50 border-green-500'
                          : 'bg-red-50 border-red-500'
                        : 'selected border-blue-500'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-center">
                    {/* Checkbox/Radio indicator */}
                    <div className="flex-shrink-0 mr-4">
                      {currentQuestion.type === 'multiple' ? (
                        <div
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? showCorrectness
                                ? isCorrectChoice
                                  ? 'bg-green-500 border-green-500'
                                  : 'bg-red-500 border-red-500'
                                : 'bg-gradient-to-br from-blue-500 to-cyan-500 border-blue-500'
                              : 'border-gray-300'
                          }`}
                        >
                          {isSelected && (
                            <svg
                              className="w-3.5 h-3.5 text-white"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path d="M5 13l4 4L19 7"></path>
                            </svg>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? showCorrectness
                                ? isCorrectChoice
                                  ? 'border-green-500'
                                  : 'border-red-500'
                                : 'border-blue-500'
                              : 'border-gray-300'
                          }`}
                        >
                          {isSelected && (
                            <div className={`w-3 h-3 rounded-full ${
                              showCorrectness
                                ? isCorrectChoice
                                  ? 'bg-green-500'
                                  : 'bg-red-500'
                                : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                            }`}></div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Choice text */}
                    <span className="text-gray-700 font-medium flex-grow">{choice.text}</span>

                    {/* Feedback icon */}
                    {showCorrectness && isSelected && (
                      <div className="flex-shrink-0 ml-2">
                        {isCorrectChoice ? (
                          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback message */}
          {showFeedback && config.showImmediateFeedback && selectedChoices.length > 0 && (
            <div
              className={`mt-6 p-4 rounded-xl ${
                selectedChoices.every(isChoiceCorrect)
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200'
                  : 'bg-gradient-to-r from-red-50 to-rose-50 border border-red-200'
              }`}
            >
              <p
                className={`text-sm font-medium flex items-center gap-2 ${
                  selectedChoices.every(isChoiceCorrect) ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {selectedChoices.every(isChoiceCorrect) ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Correct! Well done!
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Not quite right. Try reviewing your selection.
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className={`group px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
              currentQuestionIndex === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'glass text-gray-700 hover:shadow-soft-lg border border-gray-200 hover:border-blue-300'
            }`}
          >
            <svg className={`w-5 h-5 transition-transform duration-300 ${currentQuestionIndex !== 0 ? 'group-hover:-translate-x-1' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          <button
            onClick={handleNext}
            disabled={selectedChoices.length === 0}
            className={`group px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
              selectedChoices.length === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'btn-gradient text-white shadow-soft hover:shadow-glow'
            }`}
          >
            {isLastQuestion ? 'Finish Quiz' : 'Next'}
            <svg className={`w-5 h-5 transition-transform duration-300 ${selectedChoices.length > 0 ? 'group-hover:translate-x-1' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Quick navigation dots */}
        <div className="flex justify-center mt-8 gap-2 flex-wrap">
          {quizData.questions.map((_, index) => {
            const hasAnswer = userAnswers.some((ans) => ans.questionIndex === index);
            return (
              <button
                key={index}
                onClick={() => {
                  saveCurrentAnswer();
                  setCurrentQuestionIndex(index);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-150 ${
                  index === currentQuestionIndex
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 scale-125 shadow-glow'
                    : hasAnswer
                    ? 'bg-blue-300'
                    : 'bg-white/50'
                }`}
                title={`Question ${index + 1}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Quiz;
