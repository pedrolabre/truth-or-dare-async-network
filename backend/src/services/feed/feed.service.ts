import { prisma } from '../../lib/prisma';
import { computeDareStatus } from '../dares/dares.service';
import {
  FeedClubItem,
  getFeedClubItems,
} from './feed-club-items.service';
import { getLikesCount, isLikedByUser } from '../likes/likes.service';
import { buildVisibleUserWhere } from '../search/privacy';
import { publicUserSelect } from '../../utils/user-projections';
import { normalizeCursorPagination } from '../pagination';

export const DEFAULT_FEED_LIMIT = 10;
export const MAX_FEED_LIMIT = 30;

export type FeedPaginationOptions = {
  limit?: unknown;
  cursor?: unknown;
};

export type PaginatedFeedResult = {
  items: FeedItem[];
  nextCursor: string | null;
};

export type FeedArrayWithPagination = FeedItem[] & {
  items: FeedItem[];
  nextCursor: string | null;
};

export type FeedItem =
  | {
      id: string;
      type: 'truth';
      title: string;
      time: string;
      likes: number;
      likesCount: number;
      likedByMe: boolean;
      comments: number;
      participants: string[];
      extraCount: number;
      canDelete: boolean;
    }
  | {
      id: string;
      type: 'dare';
      challenger: string;
      title: string;
      attemptsLabel: string;
      expiresIn: string;
      progress: number;
      canDelete: boolean;
      status: 'active' | 'concluded' | 'expired' | 'failed';
      attemptsUsed: number;
      maxAttempts: number | null;
      completedAt: string | null;
      expiresAt: string | null;
      proofId: string | null;
      proofMediaType: 'video' | 'audio' | 'file' | null;
      proofFileUrl: string | null;
      proofThumbnailUrl: string | null;
      interactionDisabled: boolean;
      canRespond: boolean;
      likesCount: number;
      likedByMe: boolean;
    }
  | FeedClubItem;

function formatRelativePastDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.max(1, Math.floor(diffMs / 1000 / 60));

  if (diffMinutes < 60) {
    return `há ${diffMinutes}m`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `há ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `há ${diffDays}d`;
}

function formatRelativeFutureDate(date: Date): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();

  if (diffMs <= 0) {
    return 'Expirado';
  }

  const diffMinutes = Math.max(1, Math.floor(diffMs / 1000 / 60));

  if (diffMinutes < 60) {
    return `Expira em ${diffMinutes}m`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `Expira em ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `Expira em ${diffDays}d`;
}

export async function getFeedPaginated(
  userId?: string,
  options: FeedPaginationOptions = {},
): Promise<PaginatedFeedResult> {
  const pagination = normalizeCursorPagination(options, {
    defaultLimit: DEFAULT_FEED_LIMIT,
    maxLimit: MAX_FEED_LIMIT,
  });

  const visibleAuthorWhere = userId
    ? buildVisibleUserWhere(userId)
    : { deletedAt: null, isPrivate: false };

  let truthCursorId: string | undefined;
  let dareCursorId: string | undefined;
  let cursorDateCutoff: Date | undefined;

  if (pagination.cursor) {
    const [truthCursor, dareCursor] = await Promise.all([
      prisma.truth.findUnique({
        where: { id: pagination.cursor },
        select: { id: true, createdAt: true },
      }),
      prisma.dare.findUnique({
        where: { id: pagination.cursor },
        select: { id: true, createdAt: true },
      }),
    ]);

    if (truthCursor) {
      truthCursorId = truthCursor.id;
      cursorDateCutoff = truthCursor.createdAt;
    } else if (dareCursor) {
      dareCursorId = dareCursor.id;
      cursorDateCutoff = dareCursor.createdAt;
    } else {
      return {
        items: [],
        nextCursor: null,
      };
    }
  }

  const [truthsRaw, daresRaw, clubItems] = await Promise.all([
    prisma.truth.findMany({
      where: {
        author: visibleAuthorWhere,
        ...(!truthCursorId && cursorDateCutoff
          ? { createdAt: { lt: cursorDateCutoff } }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: pagination.limit + 1,
      ...(truthCursorId
        ? {
            cursor: { id: truthCursorId },
            skip: 1,
          }
        : {}),
      include: {
        author: {
          select: publicUserSelect,
        },
      },
    }),
    prisma.dare.findMany({
      where: {
        author: visibleAuthorWhere,
        ...(!dareCursorId && cursorDateCutoff
          ? { createdAt: { lt: cursorDateCutoff } }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: pagination.limit + 1,
      ...(dareCursorId
        ? {
            cursor: { id: dareCursorId },
            skip: 1,
          }
        : {}),
      include: {
        author: {
          select: publicUserSelect,
        },
        proofs: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          select: {
            id: true,
            mediaType: true,
            fileUrl: true,
          },
        },
      },
    }),
    pagination.cursor ? Promise.resolve([] as FeedClubItem[]) : getFeedClubItems(userId),
  ]);

  const hasMoreTruths = truthsRaw.length > pagination.limit;
  const hasMoreDares = daresRaw.length > pagination.limit;
  const truths = truthsRaw.slice(0, pagination.limit);
  const dares = daresRaw.slice(0, pagination.limit);

  const truthItems: FeedItem[] = await Promise.all(
    truths.map(async (truth) => {
      const likesCount = await getLikesCount(truth.id, 'truth');
      const likedByMe = userId
        ? await isLikedByUser(userId, truth.id, 'truth')
        : false;

      return {
        id: truth.id,
        type: 'truth',
        title: truth.content,
        time: formatRelativePastDate(truth.createdAt),
        likes: likesCount,
        likesCount,
        likedByMe,
        comments: 0,
        participants: [],
        extraCount: 0,
        canDelete: truth.authorId === userId,
      };
    }),
  );

  const dareItems: FeedItem[] = await Promise.all(
    dares.map(async (dare) => {
      const status = computeDareStatus(dare);
      const attemptsUsed = dare.attemptsUsed ?? 0;
      const maxAttempts = dare.maxAttempts ?? null;

      const progress =
        maxAttempts !== null && maxAttempts > 0
          ? Math.min(attemptsUsed / maxAttempts, 1)
          : 0;

      const canRespond = Boolean(userId && dare.targetUserId === userId);
      const interactionDisabled = status !== 'active' || !canRespond;
      const likesCount = await getLikesCount(dare.id, 'dare');
      const likedByMe = userId
        ? await isLikedByUser(userId, dare.id, 'dare')
        : false;
      const proof = status === 'concluded' ? dare.proofs[0] ?? null : null;

      return {
        id: dare.id,
        type: 'dare',
        challenger: dare.author.name,
        title: dare.content,
        attemptsLabel: `Tentativas: ${attemptsUsed}/${dare.maxAttempts}`,
        expiresIn:
          status === 'concluded'
            ? 'Concluído'
            : status === 'failed'
              ? 'Falhou'
              : dare.expiresAt
                ? formatRelativeFutureDate(dare.expiresAt)
                : '',
        progress,
        canDelete: dare.authorId === userId,
        status,
        attemptsUsed,
        maxAttempts,
        completedAt: dare.completedAt ? dare.completedAt.toISOString() : null,
        expiresAt: dare.expiresAt ? dare.expiresAt.toISOString() : null,
        proofId: proof?.id ?? null,
        proofMediaType: proof?.mediaType ?? null,
        proofFileUrl: proof?.fileUrl ?? null,
        proofThumbnailUrl: null,
        interactionDisabled,
        canRespond,
        likesCount,
        likedByMe,
      };
    }),
  );

  const items: FeedItem[] = [...truthItems, ...dareItems, ...clubItems];

  let nextCursor: string | null = null;
  if (hasMoreTruths && truthItems.length > 0) {
    nextCursor = truthItems[truthItems.length - 1]?.id ?? null;
  } else if (hasMoreDares && dareItems.length > 0) {
    nextCursor = dareItems[dareItems.length - 1]?.id ?? null;
  }

  return {
    items,
    nextCursor,
  };
}

export async function getFeed(
  userId?: string,
  options?: FeedPaginationOptions,
): Promise<FeedArrayWithPagination> {
  const page = await getFeedPaginated(userId, options);
  const itemsArray = [...page.items] as FeedArrayWithPagination;

  Object.defineProperty(itemsArray, 'items', {
    value: page.items,
    enumerable: false,
    writable: false,
  });

  Object.defineProperty(itemsArray, 'nextCursor', {
    value: page.nextCursor,
    enumerable: false,
    writable: false,
  });

  return itemsArray;
}
