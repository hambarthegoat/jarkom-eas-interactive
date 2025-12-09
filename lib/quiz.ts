import { getDatabase } from './sql-loader';

export interface QuizOption {
  id: string;
  questionId: string;
  optionLabel: string;
  optionText: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  correctOptionId: string;
  options: QuizOption[];
}

export interface QuestionSummary {
  id: string;
  questionText: string;
}

export async function getAllQuestions(): Promise<QuestionSummary[]> {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT id, questionText
    FROM Question
    ORDER BY CAST(id AS INTEGER)
  `);

  if (!result.length || !result[0].values.length) {
    return [];
  }

  return result[0].values.map((row: any) => ({
    id: row[0] as string,
    questionText: row[1] as string,
  }));
}

export async function getQuestion(id: string): Promise<QuizQuestion | null> {
  const db = await getDatabase();
  
  // Get question
  const questionResult = db.exec(`
    SELECT id, questionText, correctOptionId
    FROM Question
    WHERE id = ?
  `, [id]);

  if (!questionResult.length || !questionResult[0].values.length) {
    return null;
  }

  const questionRow = questionResult[0].values[0];
  
  // Get options
  const optionsResult = db.exec(`
    SELECT id, questionId, optionLabel, optionText, isCorrect
    FROM Option
    WHERE questionId = ?
    ORDER BY optionLabel
  `, [id]);

  const options: QuizOption[] = optionsResult.length
    ? optionsResult[0].values.map((row: any) => ({
        id: row[0] as string,
        questionId: row[1] as string,
        optionLabel: row[2] as string,
        optionText: row[3] as string,
        isCorrect: Boolean(row[4]),
      }))
    : [];

  return {
    id: questionRow[0] as string,
    questionText: questionRow[1] as string,
    correctOptionId: questionRow[2] as string,
    options,
  };
}

export async function getCorrectAnswer(questionId: string): Promise<string | null> {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT optionLabel
    FROM Option
    WHERE questionId = ? AND isCorrect = 1
    LIMIT 1
  `, [questionId]);

  if (!result.length || !result[0].values.length) {
    return null;
  }

  return result[0].values[0][0] as string;
}

export async function getTotalQuestions(): Promise<number> {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT COUNT(*) as count
    FROM Question
  `);

  if (!result.length || !result[0].values.length) {
    return 0;
  }

  return result[0].values[0][0] as number;
}
