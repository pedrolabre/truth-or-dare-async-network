import { Request, Router } from 'express';
import {
  changeEmailController,
  changePasswordController,
  loginController,
  signupController,
} from '../../controllers/auth/auth.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import {
  createRateLimiter,
  getRateLimitClientIp,
} from '../../middlewares/rate-limit.middleware';
import { normalizeEmail } from '../../services/auth/password-reset.validators';

const router = Router();

const AUTH_ENTRY_RATE_LIMIT_MAX = 5;
const AUTH_ENTRY_RATE_LIMIT_WINDOW_MS = 60 * 1000;

function buildIpAndEmailKey(req: Request): string {
  const ipAddress = getRateLimitClientIp(req);
  const normalizedEmail = normalizeEmail(req.body?.email);

  return `${ipAddress}:${normalizedEmail || 'unknown'}`;
}

const signupRateLimit = createRateLimiter({
  keyPrefix: 'auth:signup',
  windowMs: AUTH_ENTRY_RATE_LIMIT_WINDOW_MS,
  max: AUTH_ENTRY_RATE_LIMIT_MAX,
  keyGenerator: buildIpAndEmailKey,
});

const loginRateLimit = createRateLimiter({
  keyPrefix: 'auth:login',
  windowMs: AUTH_ENTRY_RATE_LIMIT_WINDOW_MS,
  max: AUTH_ENTRY_RATE_LIMIT_MAX,
  keyGenerator: buildIpAndEmailKey,
});

router.post('/signup', signupRateLimit, signupController);
router.post('/login', loginRateLimit, loginController);
router.post('/change-email', authMiddleware, changeEmailController);
router.post('/change-password', authMiddleware, changePasswordController);

export default router;
