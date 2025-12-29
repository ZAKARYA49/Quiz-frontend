import React, { useState } from 'react';
import { QuizData } from '../types/quiz.types';
import { exportQuizToPDF } from '../utils/pdfExport';

interface QuizPreviewProps {
  quizData: QuizData;
  onStart: () => void;
  onUploadDifferent: () => void;
}

/**
 * QuizPreview Component
 * Displays quiz information before starting
 */
const QuizPreview: React.FC<QuizPreviewProps> = ({ quizData, onStart, onUploadDifferent }) => {
  const [showPdfOptions, setShowPdfOptions] = useState(false);

  // Calculate total points
  const totalPoints = quizData.questions.reduce((sum, q) => sum + q.score, 0);
  const totalQuestions = quizData.questions.length;

  /**
   * Handle PDF export
   */
  const handleExportPDF = (includeAnswers: boolean) => {
    exportQuizToPDF(quizData, includeAnswers);
    setShowPdfOptions(false);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Ready to Start
          </h1>
          <p className="text-white/80">
            Review the quiz details below
          </p>
        </div>

        {/* Quiz Preview Card */}
        <div className="glass rounded-3xl shadow-soft-lg p-8 animate-slideUp">
          {/* Quiz Icon & Title */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {quizData.title}
            </h2>
            <p className="text-gray-600">
              {quizData.description}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{quizData.level}</div>
              <div className="text-xs text-blue-600 font-medium mt-1">Difficulty</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{totalQuestions}</div>
              <div className="text-xs text-green-600 font-medium mt-1">Questions</div>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-cyan-100/50 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-cyan-700">{totalPoints}</div>
              <div className="text-xs text-cyan-600 font-medium mt-1">Total Points</div>
            </div>
          </div>

          {/* Start Quiz Button */}
          <button
            onClick={onStart}
            className="w-full btn-gradient text-white text-base px-6 py-4 rounded-xl font-semibold mb-3 flex items-center justify-center gap-2 shadow-lg"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
            Start Quiz
          </button>

          {/* Export to PDF Button */}
          <div className="relative mb-3">
            <button
              onClick={() => setShowPdfOptions(!showPdfOptions)}
              className="w-full bg-white text-gray-700 border-2 border-gray-200 text-base px-6 py-4 rounded-xl font-medium hover:border-blue-300 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export to PDF
            </button>

            {/* PDF Options Dropdown */}
            {showPdfOptions && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-soft-lg border border-gray-100 overflow-hidden z-10 animate-scaleIn">
                <button
                  onClick={() => handleExportPDF(false)}
                  className="w-full px-5 py-4 text-left hover:bg-gray-50 transition-colors duration-150 flex items-center gap-4"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Quiz Only</div>
                    <div className="text-sm text-gray-500">For students to complete</div>
                  </div>
                </button>
                <div className="border-t border-gray-100"></div>
                <button
                  onClick={() => handleExportPDF(true)}
                  className="w-full px-5 py-4 text-left hover:bg-gray-50 transition-colors duration-150 flex items-center gap-4"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Quiz with Answers</div>
                    <div className="text-sm text-gray-500">Answer key for teachers</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Upload Different Quiz Link */}
          <button
            onClick={onUploadDifferent}
            className="w-full text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200 flex items-center justify-center gap-2 py-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Different Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizPreview;
