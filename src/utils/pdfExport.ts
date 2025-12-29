import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QuizData, Question } from '../types/quiz.types';

/**
 * Export quiz to PDF format
 * Creates a well-formatted, printable quiz document using Times font
 */
export const exportQuizToPDF = (quizData: QuizData, includeAnswers: boolean = false) => {
  const doc = new jsPDF() as any;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  
  // Calculate total points
  const totalPoints = quizData.questions.reduce((sum, q) => sum + q.score, 0);

  // ============ HEADER ============
  // Title - Times Bold
  doc.setFontSize(24);
  doc.setFont('times', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text(quizData.title, pageWidth / 2, 28, { align: 'center' });

  // Description
  if (quizData.description) {
    doc.setFontSize(12);
    doc.setFont('times', 'italic');
    doc.text(quizData.description, pageWidth / 2, 38, { align: 'center' });
  }

  // Info line
  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  const infoText = 'Level: ' + quizData.level + '    |    Questions: ' + quizData.questions.length + '    |    Total Points: ' + totalPoints;
  doc.text(infoText, pageWidth / 2, 48, { align: 'center' });

  // Separator line
  doc.setLineWidth(0.8);
  doc.setDrawColor(0, 0, 0);
  doc.line(margin, 55, pageWidth - margin, 55);

  // Instructions
  doc.setFontSize(10);
  doc.setFont('times', 'italic');
  doc.text('Instructions: Read each question carefully and select the correct answer(s).', margin, 65);

  let startY = 75;

  // ============ QUESTIONS ============
  quizData.questions.forEach((question: Question, index: number) => {
    // Check if we need a new page before starting question
    if (startY > pageHeight - 80) {
      doc.addPage();
      startY = 25;
    }

    // Question type text
    let typeText = '';
    if (question.type === 'truefalse') {
      typeText = 'True/False';
    } else if (question.type === 'single') {
      typeText = 'Single Choice';
    } else if (question.type === 'multiple') {
      typeText = 'Multiple Choice';
    }

    // Question header: number + points
    doc.setFontSize(13);
    doc.setFont('times', 'bold');
    doc.setTextColor(0, 0, 0);
    const qHeader = 'Question ' + (index + 1) + '  (' + question.score + ' point' + (question.score !== 1 ? 's' : '') + ')';
    doc.text(qHeader, margin, startY);
    startY += 5;

    // Question type
    doc.setFontSize(9);
    doc.setFont('times', 'italic');
    doc.setTextColor(80, 80, 80);
    doc.text('[' + typeText + ']', margin, startY);
    startY += 6;

    // Question text
    doc.setFontSize(12);
    doc.setFont('times', 'normal');
    doc.setTextColor(0, 0, 0);
    const questionLines = doc.splitTextToSize(question.text, pageWidth - 2 * margin);
    questionLines.forEach((line: string) => {
      if (startY > pageHeight - 30) {
        doc.addPage();
        startY = 25;
      }
      doc.text(line, margin, startY);
      startY += 6;
    });
    startY += 4;

    // Choices
    question.choices.forEach((choice, i) => {
      if (startY > pageHeight - 25) {
        doc.addPage();
        startY = 25;
      }

      const letter = String.fromCharCode(65 + i);
      const choiceX = margin + 12;
      const symbolX = margin + 5;
      
      // Draw checkbox or radio
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.4);
      
      if (question.type === 'multiple') {
        // Square checkbox - 4x4
        doc.rect(symbolX, startY - 4, 4, 4);
      } else {
        // Circle radio - radius 2
        doc.circle(symbolX + 2, startY - 2, 2);
      }

      // Choice text
      doc.setFontSize(11);
      doc.setFont('times', 'normal');
      doc.setTextColor(0, 0, 0);
      
      const choiceText = letter + '.  ' + choice.text;
      const choiceLines = doc.splitTextToSize(choiceText, pageWidth - choiceX - margin - 20);
      
      choiceLines.forEach((line: string, lineIndex: number) => {
        doc.text(line, choiceX + 6, startY);
        
        // Mark correct answer if needed
        if (includeAnswers && choice.correct && lineIndex === 0) {
          doc.setFont('times', 'bold');
          doc.text(' [CORRECT]', choiceX + 6 + doc.getTextWidth(line), startY);
          doc.setFont('times', 'normal');
        }
        startY += 5.5;
      });
    });

    startY += 6;

    // Separator line between questions
    if (index < quizData.questions.length - 1) {
      if (startY > pageHeight - 30) {
        doc.addPage();
        startY = 25;
      }
      doc.setLineWidth(0.3);
      doc.setDrawColor(180, 180, 180);
      doc.line(margin, startY - 2, pageWidth - margin, startY - 2);
      startY += 6;
    }
  });

  // Add page numbers to all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setFont('times', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text('Page ' + i + ' of ' + totalPages, pageWidth / 2, pageHeight - 12, { align: 'center' });
  }

  // Save the PDF
  const fileName = quizData.title.replace(/[^a-z0-9]/gi, '_') + (includeAnswers ? '_with_answers' : '') + '.pdf';
  doc.save(fileName);
};
