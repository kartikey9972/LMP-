/**
 * Course Hierarchy Service (Courses -> Modules -> Lessons)
 * Production TypeScript / Prisma ORM
 */

import { PrismaClient, LessonType } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateCourseInput {
  title: string;
  slug: string;
  description: string;
  instructorId: string;
  categoryId?: string;
}

export interface CreateLessonInput {
  moduleId: string;
  title: string;
  type: LessonType;
  contentUrl?: string;
  contentText?: string;
  durationMinutes: number;
  orderIndex: number;
}

/**
 * Creates a new Course record in draft status.
 */
export async function createCourse(input: CreateCourseInput) {
  return await prisma.course.create({
    data: {
      title: input.title,
      slug: input.slug,
      description: input.description,
      instructorId: input.instructorId,
      categoryId: input.categoryId,
      published: false
    }
  });
}

/**
 * Retrieves a complete course with modules and lessons ordered sequentially.
 */
export async function getCourseWithCurriculum(courseId: string) {
  return await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      instructor: {
        select: { id: true, name: true, email: true }
      },
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          lessons: {
            orderBy: { orderIndex: 'asc' },
            select: {
              id: true,
              title: true,
              type: true,
              durationMinutes: true,
              orderIndex: true,
              isMandatory: true
            }
          }
        }
      }
    }
  });
}

/**
 * Appends a new lesson to a specific module.
 */
export async function addLessonToModule(input: CreateLessonInput) {
  return await prisma.lesson.create({
    data: {
      moduleId: input.moduleId,
      title: input.title,
      type: input.type,
      contentUrl: input.contentUrl,
      contentText: input.contentText,
      durationMinutes: input.durationMinutes,
      orderIndex: input.orderIndex
    }
  });
}
