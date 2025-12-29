# Quiz Application

An interactive quiz application built with React, TypeScript, and Tailwind CSS.

## Quick Start (Windows)

**Double-click `setup-and-run.bat`** to automatically install dependencies and launch the application!

The script will:
1. Check if Node.js is installed
2. Install all dependencies (`npm install`)
3. Start the development server
4. Open the application in your browser

## Features

- ✅ **Multiple Question Types**: Support for True/False, Single Choice, and Multiple Choice questions
- 📊 **Progress Tracking**: Visual progress indicator showing current question and completion percentage
- 🎯 **Score Calculation**: Automatic scoring with detailed results breakdown
- 📱 **Responsive Design**: Works seamlessly on mobile and desktop devices
- 🎨 **Modern UI**: Clean, card-based layout with smooth transitions and animations
- ⏱️ **Optional Timer**: Configurable countdown timer for timed quizzes
- 💡 **Immediate Feedback**: Optional feature to show correctness immediately after selection
- 🔄 **Quick Navigation**: Dot indicators for jumping to any question
- 📈 **Detailed Results**: Comprehensive results page showing correct/incorrect answers
- 🎯 **Score Breakdown**: Results categorized by question type
- 📄 **PDF Export**: Export quiz results to PDF format

## Manual Installation

If you prefer manual setup:

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Example Quizzes

Check the `examples/` folder for sample quiz files:
- **simple-quiz.json** - Easy level quiz with basic questions
- **science-quiz.json** - Medium level science quiz
- **math-quiz.json** - Hard level mathematics quiz

Each example contains 5 questions demonstrating all question types (true/false, single choice, multiple choice).

## Encoding Notice

**Important:** Always save your JSON quiz files with **UTF-8 encoding** to ensure proper display of special characters. 

If you see strange characters like `&W&h&a&t&` instead of normal text:
1. Open the JSON file in a text editor that supports UTF-8 (VS Code, Notepad++, etc.)
2. Save the file with UTF-8 encoding (usually "Save with Encoding" > "UTF-8")

## Project Structure

```
src/
├── components/
│   ├── Quiz.tsx          # Main quiz component
│   └── Results.tsx       # Results display component
├── types/
│   └── quiz.types.ts     # TypeScript type definitions
├── data/
│   └── sample-quiz.json  # Sample quiz data
├── App.tsx               # Root component
├── index.tsx             # Entry point
└── index.css             # Global styles with Tailwind
```

## Using Your Own Quiz Data

### Creating a Quiz JSON File

Create a JSON file with the following structure:

```json
{
  "title": "Your Quiz Title",
  "level": "Easy",
  "description": "Quiz description",
  "questions": [
    {
      "text": "Question text?",
      "type": "single",
      "score": 10,
      "choices": [
        { "text": "Answer 1", "correct": false },
        { "text": "Answer 2", "correct": true }
      ]
    }
  ]
}
```

### Question Types

- **`truefalse`**: True/False questions (2 choices)
- **`single`**: Single choice questions (only one correct answer)
- **`multiple`**: Multiple choice questions (multiple correct answers)

### Difficulty Levels

- `Easy`
- `Medium`
- `Hard`

### Importing Your Quiz

1. Place your JSON file in the `src/data/` directory
2. Import it in `App.tsx`:

```typescript
import quizData from './data/your-quiz.json';
```

## Configuration Options

Configure optional features in `App.tsx`:

```typescript
const config: QuizConfig = {
  enableTimer: true,           // Enable/disable timer
  timerDuration: 600,          // Timer duration in seconds (10 minutes)
  showImmediateFeedback: true, // Show feedback after each answer
};
```

## Customization

### Colors by Question Type

The app uses different colors for each question type:
- **True/False**: Blue theme
- **Single Choice**: Green theme
- **Multiple Choice**: Purple theme

You can customize these in the `Quiz.tsx` component by modifying the `getQuestionTypeColor()` and `getTypeBadgeColor()` functions.

### Styling

The app uses Tailwind CSS. Customize the theme in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      // Add your custom colors, fonts, etc.
    },
  },
}
```

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## TypeScript Support

Full TypeScript support with comprehensive type definitions in `src/types/quiz.types.ts`.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
