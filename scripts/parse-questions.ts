import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Option {
  label: string;
  text: string;
}

interface Question {
  id: number;
  text: string;
  options: Option[];
}

interface Answer {
  questionId: number;
  correctOption: string;
  explanation: string;
}

function parseQuestions(filePath: string): Question[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions: Question[] = [];
  
  // Clean up malformed questions where "Question X" appears at the end
  let cleanedContent = content.replace(/(.+?)Question (\d+)\n/g, (match, before, num) => {
    // If there's content before "Question X", it's likely malformed
    if (before.trim() && !before.trim().startsWith('Question')) {
      return `\n\nQuestion ${num}\n`;
    }
    return match;
  });
  
  // Use regex to find all question blocks
  const questionPattern = /Question (\d+)\n/g;
  const matches = Array.from(cleanedContent.matchAll(questionPattern));
  
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const questionId = parseInt(match[1]);
    const startIndex = match.index! + match[0].length;
    const endIndex = i < matches.length - 1 ? matches[i + 1].index! : cleanedContent.length;
    
    const questionContent = cleanedContent.substring(startIndex, endIndex).trim();
    const lines = questionContent.split('\n').map(l => l.trim()).filter(l => l);
    
    // Find "Select one:" separator
    const selectOneIdx = lines.findIndex(l => l === 'Select one:');
    if (selectOneIdx === -1) {
      console.log(`Warning: No "Select one:" found for Question ${questionId}`);
      continue;
    }
    
    // Question text
    const questionText = lines.slice(0, selectOneIdx).join(' ');
    
    // Parse options
    const options: Option[] = [];
    for (let j = selectOneIdx + 1; j < lines.length; j++) {
      const line = lines[j];
      const optionMatch = line.match(/^([a-f])\.\s+(.+)$/);
      if (optionMatch) {
        options.push({
          label: optionMatch[1],
          text: optionMatch[2]
        });
      }
    }
    
    // Only add if we have valid options
    if (questionText && options.length >= 4) {  // At least 4 options
      questions.push({
        id: questionId,
        text: questionText,
        options
      });
    } else {
      console.log(`Warning: Question ${questionId} has only ${options.length} options`);
    }
  }
  
  return questions;
}

function parseAnswers(filePath: string): Answer[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const answers: Answer[] = [];
  
  // Split by "Question X" pattern
  const answerBlocks = content.split(/\*\*Question (\d+)\*\*\n/).filter(s => s.trim());
  
  for (let i = 0; i < answerBlocks.length; i += 2) {
    const questionId = parseInt(answerBlocks[i]);
    const answerContent = answerBlocks[i + 1];
    
    if (!answerContent) continue;
    
    const lines = answerContent.split('\n').filter(l => l.trim());
    
    // First line should be the answer in format "**x. Answer text**"
    const answerLine = lines[0];
    const match = answerLine.match(/\*\*([a-f])\.\s+(.+?)\*\*/);
    
    if (match) {
      const correctOption = match[1];
      const explanation = lines.slice(1).join(' ').trim().replace(/^\*\(/, '').replace(/\)\.\*$/, '');
      
      answers.push({
        questionId,
        correctOption,
        explanation
      });
    }
  }
  
  return answers;
}

function generateJSON() {
  const questionsPath = path.join(__dirname, '..', 'question.txt');
  const answersPath = path.join(__dirname, '..', 'answer.txt');
  
  const questions = parseQuestions(questionsPath);
  const answers = parseAnswers(answersPath);
  
  console.log(`Parsed ${questions.length} questions`);
  console.log(`Parsed ${answers.length} answers`);
  
  // Merge questions and answers
  const quizData = questions.map(q => {
    const answer = answers.find(a => a.questionId === q.id);
    return {
      ...q,
      correctOption: answer?.correctOption || '',
      explanation: answer?.explanation || ''
    };
  });
  
  // Write to JSON file
  const outputPath = path.join(__dirname, '..', 'quiz-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(quizData, null, 2));
  
  console.log(`Generated quiz-data.json with ${quizData.length} questions`);
  console.log(`Sample question:`, JSON.stringify(quizData[0], null, 2));
}

generateJSON();
