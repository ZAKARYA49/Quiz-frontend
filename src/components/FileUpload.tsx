import React, { useState, useCallback } from 'react';
import { QuizData } from '../types/quiz.types';

interface FileUploadProps {
  onQuizLoad: (quizData: QuizData) => void;
}

/**
 * FileUpload Component
 * Handles drag-and-drop and file selection for quiz JSON files
 */
const FileUpload: React.FC<FileUploadProps> = ({ onQuizLoad }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Validate quiz JSON structure
   */
  const validateQuizData = (data: any): data is QuizData => {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid JSON format');
    }

    if (!data.title || typeof data.title !== 'string') {
      throw new Error('Quiz must have a title (string)');
    }

    if (!data.level || !['Easy', 'Medium', 'Hard'].includes(data.level)) {
      throw new Error('Quiz level must be Easy, Medium, or Hard');
    }

    if (!data.description || typeof data.description !== 'string') {
      throw new Error('Quiz must have a description (string)');
    }

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      throw new Error('Quiz must have at least one question');
    }

    // Validate each question
    data.questions.forEach((q: any, index: number) => {
      if (!q.text || typeof q.text !== 'string') {
        throw new Error(`Question ${index + 1}: missing or invalid text`);
      }

      if (!['truefalse', 'single', 'multiple'].includes(q.type)) {
        throw new Error(`Question ${index + 1}: type must be truefalse, single, or multiple`);
      }

      if (typeof q.score !== 'number' || q.score <= 0) {
        throw new Error(`Question ${index + 1}: score must be a positive number`);
      }

      if (!Array.isArray(q.choices) || q.choices.length < 2) {
        throw new Error(`Question ${index + 1}: must have at least 2 choices`);
      }

      // Validate choices
      let hasCorrectAnswer = false;
      q.choices.forEach((c: any, cIndex: number) => {
        if (!c.text || typeof c.text !== 'string') {
          throw new Error(`Question ${index + 1}, Choice ${cIndex + 1}: missing or invalid text`);
        }
        if (typeof c.correct !== 'boolean') {
          throw new Error(`Question ${index + 1}, Choice ${cIndex + 1}: correct must be boolean`);
        }
        if (c.correct) hasCorrectAnswer = true;
      });

      if (!hasCorrectAnswer) {
        throw new Error(`Question ${index + 1}: must have at least one correct answer`);
      }
    });

    return true;
  };

  /**
   * Process uploaded file
   */
  const processFile = useCallback(async (file: File) => {
    setError(null);
    setIsLoading(true);

    try {
      // Check file type
      if (!file.name.endsWith('.json')) {
        throw new Error('Please upload a JSON file');
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('File size must be less than 5MB');
      }

      // Read file content with UTF-8 encoding
      const reader = new FileReader();
      
      const text = await new Promise<string>((resolve, reject) => {
        reader.onload = (e) => {
          const result = e.target?.result;
          if (typeof result === 'string') {
            resolve(result);
          } else {
            reject(new Error('Failed to read file as text'));
          }
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file, 'UTF-8'); // Force UTF-8 encoding
      });
      
      // Parse JSON with UTF-8 encoding
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Invalid JSON format. Please check your file syntax.');
      }

      // Validate structure
      if (validateQuizData(data)) {
        onQuizLoad(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz file');
    } finally {
      setIsLoading(false);
    }
  }, [onQuizLoad]);

  /**
   * Handle drag events
   */
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  /**
   * Handle file input change
   */
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-fadeIn">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            Quiz Application
          </h1>
          <p className="text-lg text-white/80">
            Upload your JSON quiz file to begin
          </p>
        </div>

        {/* Upload Card */}
        <div className="glass rounded-3xl shadow-soft-lg p-10 animate-slideUp">
          {/* Upload Area */}
          <div
            className={`relative rounded-2xl p-10 border-2 border-dashed transition-all duration-300 cursor-pointer ${
              isDragging
                ? 'border-primary-500 bg-primary-50 scale-[1.02]'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              disabled={isLoading}
            />

            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center justify-center"
            >
              {/* Animated Icon */}
              <div className={`mb-6 transition-all duration-300 ${isDragging ? 'scale-110 -translate-y-2' : ''}`}>
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse-slow"></div>
                  <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg
                      className="w-10 h-10 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Text */}
              <div className="text-center">
                {isLoading ? (
                  <div className="space-y-4">
                    <div className="relative w-14 h-14 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-primary-200"></div>
                      <div className="absolute inset-0 rounded-full border-4 border-primary-600 border-t-transparent animate-spin"></div>
                    </div>
                    <p className="text-lg font-medium text-gray-700">Processing quiz...</p>
                  </div>
                ) : (
                  <>
                    <p className="text-xl font-semibold text-gray-800 mb-2">
                      {isDragging ? 'Drop your file here' : 'Drag & drop your quiz file'}
                    </p>
                    <p className="text-gray-500 mb-5">or</p>
                    <span className="inline-block btn-gradient text-white px-8 py-3 rounded-xl font-semibold shadow-lg">
                      Browse Files
                    </span>
                    <p className="text-sm text-gray-400 mt-5">
                      Supports JSON files up to 5MB
                    </p>
                  </>
                )}
              </div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 animate-scaleIn">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-red-800 font-semibold mb-1">Upload Error</h3>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
