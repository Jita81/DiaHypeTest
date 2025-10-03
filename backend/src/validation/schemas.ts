/**
 * Validation schemas using Zod
 */

import { z } from 'zod';

export const QuestionnaireResponseSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  answer: z.union([
    z.string(),
    z.number(),
    z.array(z.string())
  ])
});

export const QuestionnaireSubmissionSchema = z.object({
  responses: z.array(QuestionnaireResponseSchema).min(1, 'At least one response is required')
});

export type ValidatedQuestionnaireSubmission = z.infer<typeof QuestionnaireSubmissionSchema>;
