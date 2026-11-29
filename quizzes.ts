/**
 * Server-Side Quiz Auto-Grading Engine
 * Production TypeScript / Prisma ORM
 */

import { PrismaClient } from '@prisma/client';
import { updateLessonProgress } from './progress';

const prisma = new PrismaClient();

export interface SubmitQuizInput {
  userId: string;
  quizId: string;
  answers: Record<string, string>; // { [questionId]: selectedOptionId }
}

/**
 * Validates student answers securely against database answers.
 * Saves the attempt and marks the parent lesson complete if passed.
 */
export async function gradeQuizSubmission(input: SubmitQuizInput) {
  const { userId, quizId, answers } = input;

  // 1. Fetch the quiz with questions and options
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      lesson: true,
      questions: {
        include: { options: true }
      }
    }
  });

  if (!quiz) throw new Error('Quiz not found.');

  // 2. Score calculation
  let totalPoints = 0;
  let earnedPoints = 0;

  for (const question of quiz.questions) {
    totalPoints += question.points;
    const selectedOptionId = answers[question.id];

    if (selectedOptionId) {
      const correctOption = question.options.find(opt => opt.isCorrect);
      if (correctOption && correctOption.id === selectedOptionId) {
        earnedPoints += question.points;
      }
    }
  }

  const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = scorePercent >= quiz.passingScore;

  // 3. Save Attempt
  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId,
      userId,
      score: scorePercent,
      passed,
      answers
    }
  });

  // 4. If passed, mark the lesson as completed
  if (passed) {
    await updateLessonProgress({
      userId,
      lessonId: quiz.lessonId,
      markCompleted: true
    });
  }

  return {
    attemptId: attempt.id,
    scorePercent,
    passed,
    passingScore: quiz.passingScore
  };
}
