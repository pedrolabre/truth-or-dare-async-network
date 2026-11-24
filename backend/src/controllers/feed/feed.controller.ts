import { NextFunction, Request, Response } from 'express';
import { getFeedPaginated } from '../../services/feed/feed.service';
import { errorMiddleware } from '../../middlewares/error.middleware';

export async function getFeedController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user?.sub;
    const hasPaginationQuery =
      req.query.limit !== undefined || req.query.cursor !== undefined;

    const result = await getFeedPaginated(userId, {
      limit: req.query.limit,
      cursor: req.query.cursor,
    });

    res.setHeader('x-next-cursor', result.nextCursor ?? '');

    if (hasPaginationQuery) {
      return res.status(200).json(result);
    }

    return res.status(200).json(result.items);
  } catch (error) {
    return errorMiddleware(error, req, res, next);
  }
}
