import { NextFunction, Request, Response } from 'express';
import { createDare, deleteDareService } from '../../services/dares/dares.service';
import {
  errorMiddleware,
  isPrismaError,
} from '../../middlewares/error.middleware';

export async function createDareController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authorId = req.user?.sub;
    const { content, targetUserId, maxAttempts, expiresAt } = req.body;

    const dare = await createDare({
      authorId: authorId ?? '',
      targetUserId: typeof targetUserId === 'string' ? targetUserId : '',
      content: typeof content === 'string' ? content : '',
      maxAttempts: typeof maxAttempts === 'number' ? maxAttempts : undefined,
      expiresAt:
        typeof expiresAt === 'string' || expiresAt === null
          ? expiresAt
          : undefined,
    });

    return res.status(201).json(dare);
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error ? error.message : 'Erro interno ao criar dare';

    const isValidation =
      message === 'authorId is required' ||
      message === 'targetUserId is required' ||
      message === 'content is required' ||
      message === 'maxAttempts must be a positive integer' ||
      message === 'expiresAt must be a valid date';

    if (isValidation) {
      return res.status(400).json({
        error: message,
      });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function deleteDareController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const id = typeof req.params.id === 'string' ? req.params.id : '';

    if (!userId) {
      return res.status(401).json({
        error: 'Não autorizado',
      });
    }

    await deleteDareService({
      dareId: id,
      userId,
    });

    return res.status(204).send();
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error ? error.message : 'Erro interno ao deletar dare';

    if (message === 'Dare não encontrado' || message === 'Não autorizado') {
      return res.status(400).json({
        error: message,
      });
    }

    return errorMiddleware(error, req, res, next);
  }
}
