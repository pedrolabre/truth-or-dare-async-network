import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth/auth.routes';
import passwordResetRoutes from './routes/auth/password-reset.routes';
import feedRoutes from './routes/feed/feed.routes';
import truthsRoutes from './routes/truths/truths.routes';
import daresRoutes from './routes/dares/dares.routes';
import dareProofsRoutes from './routes/dares/proofs.routes';
import usersRoutes from './routes/users/users.routes';
import uploadsRoutes from './routes/uploads/uploads.routes';
import truthLikesRoutes from './routes/truths/likes.routes';
import truthCommentsLikesRoutes from './routes/truths/comments-likes.routes';
import dareLikesRoutes from './routes/dares/likes.routes';
import clubLikesRoutes from './routes/clubs/likes.routes';
import clubFeedRoutes from './routes/clubs/feed.routes';
import clubPromptsRoutes from './routes/clubs/prompts.routes';
import clubsRoutes from './routes/clubs/clubs.routes';
import notificationsRoutes from './routes/notifications.routes';
import searchRoutes from './routes/search/search.routes';
import supportRoutes from './routes/support/support.routes';
import appInfoRoutes from './routes/app-info/app-info.routes';
import {
  errorMiddleware,
  notFoundMiddleware,
} from './middlewares/error.middleware';

function getAllowedCorsOrigins(): string[] {
  const rawOrigins =
    process.env.CORS_ORIGINS ??
    process.env.CORS_ORIGIN ??
    process.env.ALLOWED_ORIGINS ??
    '';

  const parsed = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (parsed.length > 0) {
    return parsed;
  }

  return [
    'http://localhost:3000',
    'http://localhost:8081',
    'http://localhost:19006',
    'http://127.0.0.1:8081',
  ];
}

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const allowedOrigins = getAllowedCorsOrigins();

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/auth', passwordResetRoutes);
app.use('/feed', feedRoutes);
app.use('/truths', truthsRoutes);
app.use('/dares', dareProofsRoutes);
app.use('/dares', daresRoutes);
app.use('/users', usersRoutes);
app.use('/uploads', uploadsRoutes);
app.use('/clubs', clubFeedRoutes);
app.use('/clubs', clubPromptsRoutes);
app.use('/clubs', clubsRoutes);
app.use('/notifications', notificationsRoutes);
app.use('/search', searchRoutes);
app.use('/support', supportRoutes);
app.use('/app-info', appInfoRoutes);
app.use(truthLikesRoutes);
app.use(truthCommentsLikesRoutes);
app.use(dareLikesRoutes);
app.use(clubLikesRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
