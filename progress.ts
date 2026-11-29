/**
 * Student Progress Engine & Auto-Certification Trigger
 * Production TypeScript / Prisma ORM
 */

import { PrismaClient, ProgressStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface UpdateProgressInput {
  userId: string;
  lessonId: string;
  lastPositionSeconds?: number;
  pagesRead?: number;
  totalPages?: number;
  markCompleted?: boolean;
}

/**
 * Updates a student's progress on an individual lesson and recalculates overall course progress.
 */
export async function updateLessonProgress(input: UpdateProgressInput) {
  const { userId, lessonId, lastPositionSeconds = 0, pagesRead = 0, totalPages = 0, markCompleted } = input;

  // 1. Fetch lesson to know the parent course
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { module: { select: { courseId: true } } }
  });

  if (!lesson) throw new Error('Lesson not found.');
  const courseId = lesson.module.courseId;

  // 2. Upsert LessonProgress record
  const progressRecord = await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: { userId, lessonId }
    },
    update: {
      lastPositionSeconds,
      pagesRead,
      totalPages,
      status: markCompleted ? ProgressStatus.COMPLETED : ProgressStatus.IN_PROGRESS,
      completedAt: markCompleted ? new Date() : undefined
    },
    create: {
      userId,
      lessonId,
      lastPositionSeconds,
      pagesRead,
      totalPages,
      status: markCompleted ? ProgressStatus.COMPLETED : ProgressStatus.IN_PROGRESS,
      completedAt: markCompleted ? new Date() : undefined
    }
  });

  // 3. Recalculate overall course progress percentage
  const totalMandatoryLessons = await prisma.lesson.count({
    where: {
      module: { courseId },
      isMandatory: true
    }
  });

  const completedMandatoryLessons = await prisma.lessonProgress.count({
    where: {
      userId,
      status: ProgressStatus.COMPLETED,
      lesson: {
        module: { courseId },
        isMandatory: true
      }
    }
  });

  const progressPercent = totalMandatoryLessons > 0
    ? Math.round((completedMandatoryLessons / totalMandatoryLessons) * 100 * 10) / 10
    : 0;

  const isCompleted = progressPercent >= 100.0;

  // 4. Update Course Enrollment
  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId, courseId }
    },
    update: {
      progressPercent,
      completedAt: isCompleted ? new Date() : null,
      lastAccessedAt: new Date()
    },
    create: {
      userId,
      courseId,
      progressPercent,
      completedAt: isCompleted ? new Date() : null
    }
  });

  // 5. If 100% completed, auto-issue certificate if not already created
  if (isCompleted) {
    const existingCert = await prisma.certificate.findUnique({
      where: {
        userId_courseId: { userId, courseId }
      }
    });

    if (!existingCert) {
      const certNumber = `CERT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      await prisma.certificate.create({
        data: {
          userId,
          courseId,
          certificateNumber: certNumber
        }
      });
    }
  }

  return { progressRecord, enrollment, progressPercent, isCompleted };
}
