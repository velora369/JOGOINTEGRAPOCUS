import { z } from 'zod';
import { cases, gameSessions, users, EvaluateRequestSchema, EvaluateResponseSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  cases: {
    list: {
      method: 'GET' as const,
      path: '/api/cases',
      responses: {
        200: z.array(z.custom<typeof cases.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/cases/:id',
      responses: {
        200: z.custom<typeof cases.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    next: {
      method: 'GET' as const,
      path: '/api/cases/next', // Logic to get next case for current user session
      responses: {
        200: z.custom<typeof cases.$inferSelect>().nullable(), // Null if no more cases
      },
    }
  },
  session: {
    start: {
      method: 'POST' as const,
      path: '/api/session/start',
      input: z.object({}),
      responses: {
        201: z.custom<typeof gameSessions.$inferSelect>(),
      },
    },
    current: {
      method: 'GET' as const,
      path: '/api/session/current',
      responses: {
        200: z.custom<typeof gameSessions.$inferSelect>().nullable(),
      }
    }
  },
  game: {
    evaluate: {
      method: 'POST' as const,
      path: '/api/game/evaluate',
      input: EvaluateRequestSchema,
      responses: {
        200: EvaluateResponseSchema,
      },
    },
  },
  user: {
    me: {
      method: 'GET' as const,
      path: '/api/user/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
