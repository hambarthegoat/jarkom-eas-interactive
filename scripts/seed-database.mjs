import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const workspaceRoot = join(__dirname, '..');

// Parse question.txt
async function parseQuestions() {
  const questionText = await fs.readFile(join(workspaceRoot, 'question.txt'), 'utf-8');
  const answerText = await fs.readFile(join(workspaceRoot, 'answer.txt'), 'utf-8');

  // Parse questions - new format: "Question N"
  const questionBlocks = questionText.split(/Question\s+(\d+)/g).filter(Boolean);
  
  const questions = [];
  for (let i = 0; i < questionBlocks.length; i += 2) {
    const questionNumber = parseInt(questionBlocks[i]);
    let content = questionBlocks[i + 1];
    
    if (!content || !content.trim()) {
      console.log(`⚠️  Question ${questionNumber} has no content, checking if it's malformed...`);
      // For empty questions, try to get text from the end of previous question
      if (i >= 2) {
        const prevContent = questionBlocks[i - 1];
        // Look for the SECOND "Select one:" in previous block
        // The text between the two "Select one:" markers is our question
        const parts = prevContent.split('Select one:');
        if (parts.length >= 3) {
          // There are multiple "Select one:" - the text between last two is our question
          const beforeLastSelect = parts[parts.length - 2];
          const afterLastSelect = parts[parts.length - 1];
          
          // Find where the previous question's options end
          const lines = beforeLastSelect.split('\n');
          let questionStartIdx = lines.length - 1;
          // Go backwards to find where options stop (last line starting with a-f.)
          for (let j = lines.length - 1; j >= 0; j--) {
            if (!/^[a-f]\.\s/.test(lines[j].trim()) && lines[j].trim()) {
              questionStartIdx = j;
              break;
            }
          }
          
          const extractedQuestion = lines.slice(questionStartIdx).join('\n').trim();
          content = extractedQuestion + '\nSelect one:\n' + afterLastSelect;
          console.log(`   ✓ Reconstructed Question ${questionNumber}: "${extractedQuestion.substring(0, 60)}..."`);
        }
      }
      
      if (!content || !content.trim()) {
        console.log(`   ✗ Could not reconstruct Question ${questionNumber}, skipping`);
        continue;
      }
    }

    // Extract question text (everything before "Select one:")
    let questionText;
    let optionsText;
    
    const selectOneMatch = content.match(/Select one:/);
    if (selectOneMatch) {
      questionText = content.substring(0, selectOneMatch.index).trim();
      optionsText = content.substring(selectOneMatch.index + selectOneMatch[0].length);
    } else {
      // No "Select one:" - try to extract question and options anyway
      const lines = content.trim().split('\n');
      const firstOptionIdx = lines.findIndex(l => /^[a-f]\.\s/.test(l.trim()));
      
      if (firstOptionIdx > 0) {
        questionText = lines.slice(0, firstOptionIdx).join(' ').trim();
        optionsText = lines.slice(firstOptionIdx).join('\n');
      } else {
        console.log(`⚠️  Skipping Question ${questionNumber}: cannot parse structure`);
        continue;
      }
    }

    // Extract options
    const optionRegex = /^([a-f])\.\s+(.+?)$/gm;
    const options = [];
    let optionMatch;

    while ((optionMatch = optionRegex.exec(optionsText)) !== null) {
      options.push({
        label: optionMatch[1],
        text: optionMatch[2].trim()
      });
    }

    if (options.length >= 4) {
      questions.push({
        id: questionNumber,
        text: questionText,
        options
      });
    } else {
      console.log(`⚠️  Skipping Question ${questionNumber}: only ${options.length} options found`);
    }
  }

  // Parse answers - format: "**Question N**" followed by "**X. ..."
  const answerRegex = /\*\*Question\s+(\d+)\*\*[\s\S]*?\*\*([a-f])\./gi;
  const answers = {};
  let answerMatch;
  while ((answerMatch = answerRegex.exec(answerText)) !== null) {
    answers[parseInt(answerMatch[1])] = answerMatch[2].toLowerCase();
  }

  return { questions, answers };
}

async function createDatabase() {
  console.log('Parsing questions and answers...');
  const { questions, answers } = await parseQuestions();
  console.log(`Found ${questions.length} valid questions`);
  console.log(`Found ${Object.keys(answers).length} answers`);

  // Initialize SQL.js
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // Create schema
  db.run(`
    CREATE TABLE Question (
      id INTEGER PRIMARY KEY,
      questionText TEXT NOT NULL,
      correctOptionId INTEGER
    )
  `);

  db.run(`
    CREATE TABLE Option (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      questionId INTEGER NOT NULL,
      optionLabel TEXT NOT NULL,
      optionText TEXT NOT NULL,
      isCorrect INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (questionId) REFERENCES Question(id)
    )
  `);

  // Insert data
  const insertQuestionStmt = db.prepare(
    'INSERT INTO Question (id, questionText) VALUES (?, ?)'
  );
  const insertOptionStmt = db.prepare(
    'INSERT INTO Option (questionId, optionLabel, optionText, isCorrect) VALUES (?, ?, ?, ?)'
  );

  for (const question of questions) {
    const correctAnswer = answers[question.id];

    // Insert question
    insertQuestionStmt.run([question.id, question.text]);

    // Insert options
    for (const option of question.options) {
      const isCorrect = option.label === correctAnswer ? 1 : 0;
      insertOptionStmt.run([
        question.id,
        option.label,
        option.text,
        isCorrect
      ]);
    }
  }

  insertQuestionStmt.free();
  insertOptionStmt.free();

  // Update correctOptionId
  db.run(`
    UPDATE Question 
    SET correctOptionId = (
      SELECT id FROM Option 
      WHERE Option.questionId = Question.id 
      AND Option.isCorrect = 1 
      LIMIT 1
    )
  `);

  // Export database
  const data = db.export();
  const buffer = Buffer.from(data);
  
  const publicDir = join(workspaceRoot, 'public');
  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(join(publicDir, 'quiz.db'), buffer);

  db.close();

  console.log('✅ Database created successfully at public/quiz.db');
  console.log(`   Total questions: ${questions.length}`);
}

createDatabase().catch(console.error);
