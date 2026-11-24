import { NextFunction, Request, Response } from 'express';
import {
  createTruth,
  createTruthCommentService,
  deleteTruthCommentService,
  deleteTruthService,
  getTruthCommentsService,
  updateTruthCommentService,
} from '../../services/truths/truths.service';
import {
  errorMiddleware,
  isPrismaError,
} from '../../middlewares/error.middleware';

export async function createTruthController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authorId = req.user?.sub;
    const { content, targetUserId } = req.body;

    const truth = await createTruth({
      authorId: authorId ?? '',
      targetUserId: typeof targetUserId === 'string' ? targetUserId : '',
      content: typeof content === 'string' ? content : '',
    });

    return res.status(201).json(truth);
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error ? error.message : 'Erro interno ao criar truth';

    const isValidation =
      message === 'Usuário autenticado não encontrado' ||
      message === 'Usuário alvo é obrigatório' ||
      message === 'Conteúdo é obrigatório';

    if (isValidation) {
      return res.status(400).json({
        error: message,
      });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function deleteTruthController(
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

    await deleteTruthService({
      truthId: id,
      userId,
    });

    return res.status(204).send();
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error ? error.message : 'Erro interno ao deletar truth';

    if (message === 'Truth não encontrada' || message === 'Não autorizado') {
      return res.status(400).json({
        error: message,
      });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function getTruthCommentsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const truthId = typeof req.params.id === 'string' ? req.params.id : '';

    if (!userId) {
      return res.status(401).json({
        error: 'Não autorizado',
      });
    }

    const comments = await getTruthCommentsService({
      truthId,
      userId,
    });

    return res.status(200).json(comments);
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error
        ? error.message
        : 'Erro interno ao buscar comentários';

    if (message === 'Não autorizado') {
      return res.status(401).json({ error: message });
    }

    if (message === 'Truth não encontrada') {
      return res.status(404).json({ error: message });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function createTruthCommentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const truthId = typeof req.params.id === 'string' ? req.params.id : '';
    const { text, parentId } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Não autorizado',
      });
    }

    const comment = await createTruthCommentService({
      truthId,
      userId,
      text,
      parentId: typeof parentId === 'string' ? parentId : undefined,
    });

    return res.status(201).json(comment);
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error
        ? error.message
        : 'Erro interno ao criar comentário';

    if (message === 'Não autorizado') {
      return res.status(401).json({ error: message });
    }

    if (
      message === 'Truth não encontrada' ||
      message === 'Comentário pai não encontrado'
    ) {
      return res.status(404).json({ error: message });
    }

    if (
      message === 'Comentário é obrigatório' ||
      message.startsWith('Comentário deve ter no máximo') ||
      message === 'Não é possível responder uma resposta'
    ) {
      return res.status(400).json({ error: message });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function updateTruthCommentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const commentId =
      typeof req.params.id === 'string' ? req.params.id : '';
    const { text } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Não autorizado',
      });
    }

    const comment = await updateTruthCommentService({
      commentId,
      userId,
      text,
    });

    return res.status(200).json(comment);
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error
        ? error.message
        : 'Erro interno ao editar comentário';

    if (message === 'Não autorizado') {
      return res.status(403).json({ error: message });
    }

    if (message === 'Comentário não encontrado') {
      return res.status(404).json({ error: message });
    }

    if (
      message === 'Comentário é obrigatório' ||
      message.startsWith('Comentário deve ter no máximo')
    ) {
      return res.status(400).json({ error: message });
    }

    return errorMiddleware(error, req, res, next);
  }
}

export async function deleteTruthCommentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const commentId =
      typeof req.params.id === 'string' ? req.params.id : '';

    if (!userId) {
      return res.status(401).json({
        error: 'Não autorizado',
      });
    }

    await deleteTruthCommentService({
      commentId,
      userId,
    });

    return res.status(204).send();
  } catch (error) {
    if (isPrismaError(error)) {
      return errorMiddleware(error, req, res, next);
    }

    const message =
      error instanceof Error
        ? error.message
        : 'Erro interno ao excluir comentário';

    if (message === 'Não autorizado') {
      return res.status(403).json({ error: message });
    }

    if (message === 'Comentário não encontrado') {
      return res.status(404).json({ error: message });
    }

    return errorMiddleware(error, req, res, next);
  }
}
