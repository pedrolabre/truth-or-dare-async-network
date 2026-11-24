import { NextFunction, Request, Response } from 'express';
import { Prisma } from '../generated/prisma/client';

export function isPrismaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientValidationError ||
    error instanceof Prisma.PrismaClientUnknownRequestError ||
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  ) {
    return true;
  }

  const candidate = error as { code?: unknown; name?: unknown };

  if (
    typeof candidate.code === 'string' &&
    /^P2\d{3}$/.test(candidate.code)
  ) {
    return true;
  }

  if (
    typeof candidate.name === 'string' &&
    candidate.name.startsWith('PrismaClient')
  ) {
    return true;
  }

  return false;
}

export function notFoundMiddleware(_req: Request, res: Response) {
  return res.status(404).json({
    error: 'Endpoint não encontrado',
    code: 'ROUTE_NOT_FOUND',
  });
}

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const errObj = (error ?? {}) as {
    code?: unknown;
    name?: unknown;
    status?: unknown;
    statusCode?: unknown;
    type?: unknown;
  };

  if (errObj.code === 'P2002') {
    return res.status(409).json({
      error: 'Registro já existente',
      code: 'CONFLICT',
    });
  }

  if (errObj.code === 'P2003' || errObj.code === 'P2025') {
    return res.status(404).json({
      error: 'Recurso referenciado não foi encontrado',
      code: 'NOT_FOUND',
    });
  }

  if (
    error instanceof Prisma.PrismaClientValidationError ||
    errObj.name === 'PrismaClientValidationError'
  ) {
    return res.status(400).json({
      error: 'Dados inválidos na requisição',
      code: 'VALIDATION_ERROR',
    });
  }

  if (
    error instanceof SyntaxError &&
    (errObj.status === 400 || errObj.statusCode === 400)
  ) {
    return res.status(400).json({
      error: 'JSON malformado na requisição',
      code: 'INVALID_JSON',
    });
  }

  if (
    errObj.status === 413 ||
    errObj.statusCode === 413 ||
    errObj.type === 'entity.too.large'
  ) {
    return res.status(413).json({
      error: 'Payload excede o limite permitido',
      code: 'PAYLOAD_TOO_LARGE',
    });
  }

  console.error(error);

  return res.status(500).json({
    error: 'Ocorreu um erro interno no servidor',
    code: 'INTERNAL_SERVER_ERROR',
  });
}
