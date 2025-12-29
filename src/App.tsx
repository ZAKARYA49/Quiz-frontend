import React, { useState } from 'react';
import Quiz from './components/Quiz';
import FileUpload from './components/FileUpload';
import QuizPreview from './components/QuizPreview';
import { QuizData, QuizConfig } from './types/quiz.types';

/**
 * Main App Component
 * Entry point for the Quiz Application
 */
function App() {
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  // Quiz configuration (optional features)
  const config: QuizConfig = {
    enableTimer: false, // Set to true to enable timer
    timerDuration: 600, // 10 minutes (in seconds)
    showImmediateFeedback: false, // Set to true to show immediate feedback
  };

  /**
   * Handle quiz file upload
   */
  const handleQuizLoad = (data: QuizData) => {
    setQuizData(data);
    setShowQuiz(false); // Show preview first
  };

  /**
   * Handle start quiz from preview
   */
  const handleStartQuiz = () => {
    setShowQuiz(true);
  };

  /**
   * Handle quiz restart - return to file upload
   */
  const handleBackToUpload = () => {
    setQuizData(null);
    setShowQuiz(false);
  };

  return (
    <div className="App">
      {!quizData ? (
        <FileUpload onQuizLoad={handleQuizLoad} />
      ) : !showQuiz ? (
        <QuizPreview 
          quizData={quizData} 
          onStart={handleStartQuiz}
          onUploadDifferent={handleBackToUpload}
        />
      ) : (
        <Quiz quizData={quizData} config={config} onBackToUpload={handleBackToUpload} />
      )}
    </div>
  );
}

export default App;
