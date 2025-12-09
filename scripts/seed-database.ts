// DEPRECATED: This file is not used. Use seed-database.mjs instead.
// Kept for reference only.

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface QuizQuestion {
  id: number;
  questionText: string;
  options: { label: string; text: string; }[];
  correctOption: string;
  explanation: string;
}

// Parse questions from question.txt
function parseQuestions(): Map<number, Omit<QuizQuestion, 'correctOption' | 'explanation'>> {
  const filePath = path.join(__dirname, '..', 'question.txt');
  const content = fs.readFileSync(filePath, 'utf-8');
  const questionsMap = new Map();
  
  const questionPattern = /Question (\d+)\n/g;
  const matches = Array.from(content.matchAll(questionPattern));
  
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const questionId = parseInt(match[1]);
    const startIndex = match.index! + match[0].length;
    const endIndex = i < matches.length - 1 ? matches[i + 1].index! : content.length;
    
    const questionContent = content.substring(startIndex, endIndex).trim();
    const lines = questionContent.split('\n').map(l => l.trim()).filter(l => l);
    
    const selectOneIdx = lines.findIndex(l => l === 'Select one:');
    if (selectOneIdx === -1) continue;
    
    const questionText = lines.slice(0, selectOneIdx).join(' ');
    
    const options: { label: string; text: string }[] = [];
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
    
    if (questionText && options.length >= 4) {
      questionsMap.set(questionId, {
        id: questionId,
        questionText,
        options
      });
    }
  }
  
  return questionsMap;
}

// Parse answers from answer.txt
function parseAnswers(): Map<number, { correctOption: string; explanation: string }> {
  const filePath = path.join(__dirname, '..', 'answer.txt');
  const content = fs.readFileSync(filePath, 'utf-8');
  const answersMap = new Map();
  
  const answerBlocks = content.split(/\*\*Question (\d+)\*\*\n/).filter(s => s.trim());
  
  for (let i = 0; i < answerBlocks.length; i += 2) {
    const questionId = parseInt(answerBlocks[i]);
    const answerContent = answerBlocks[i + 1];
    
    if (!answerContent) continue;
    
    const lines = answerContent.split('\n').filter(l => l.trim());
    const answerLine = lines[0];
    const match = answerLine.match(/\*\*([a-f])\.\s+.+?\*\*/);
    
    if (match) {
      const correctOption = match[1];
      const explanation = lines.slice(1).join(' ').trim()
        .replace(/^\*\(/, '')
        .replace(/\)\.\*$/, '')
        .replace(/\*\(/g, '(')
        .replace(/\)\.\*/g, ')');
      
      answersMap.set(questionId, {
        correctOption,
        explanation
      });
    }
  }
  
  return answersMap;
}

// Create and populate database
function createDatabase() {
  console.log('This file is deprecated. Use: npm run seed');
  console.log('Or run: node scripts/seed-database.mjs');
  /*
  const dbPath = path.join(__dirname, '..', 'public', 'quiz.db');
  
  // Remove existing database
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
  
  // Ensure public directory exists
  const publicDir = path.join(__dirname, '..', 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  // Database code removed - use seed-database.mjs instead
  */
}

// Run
try {
  createDatabase();
} catch (error) {
  console.error('❌ Error:', error);
  process.exit(1);
}
