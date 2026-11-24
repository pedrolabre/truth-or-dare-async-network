import express from 'express';
import request from 'supertest';
import fullApp from '../src/app';
import feedRoutes from '../src/routes/feed/feed.routes';
import { ProofMediaType } from '../src/generated/prisma/client';
import { prisma } from '../src/lib/prisma';
import {
  addUserToClub,
  buildFeedScenario,
  createTestClub,
  createTestDare,
  createTestTruth,
  createTestUser,
  resetFeedData,
} from '../src/test-utils/factories';
import { generateToken } from '../src/utils/jwt';
import { applyTestDatabaseHooks } from './test-db';

function createTestApp() {
  const app = express();

  app.use(express.json());
  app.use('/feed', feedRoutes);

  return app;
}

describe('GET /feed', () => {
  const app = createTestApp();

  applyTestDatabaseHooks({
    resetBeforeEach: true,
    resetAfterAll: true,
    disconnectAfterAll: true,
  });

  it('deve retornar 401 quando o token não for informado', async () => {
    const response = await request(app).get('/feed');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: 'Token não informado',
    });
  });

  it('deve retornar 401 quando o token estiver mal formatado', async () => {
    const response = await request(app)
      .get('/feed')
      .set('Authorization', 'Token abc123');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: 'Token mal formatado',
    });
  });

  it('deve retornar 401 quando o token for inválido', async () => {
    const response = await request(app)
      .get('/feed')
      .set('Authorization', 'Bearer token-invalido');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: 'Token inválido ou expirado',
    });
  });

  it('deve retornar o feed real persistido no banco para usuário autenticado', async () => {
    const scenario = await buildFeedScenario();

    const token = generateToken({
      sub: scenario.users.owner.id,
      email: scenario.users.owner.email,
      name: scenario.users.owner.name,
    });

    const response = await request(app)
      .get('/feed')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(7);

    const truthItems = response.body.filter((item: any) => item.type === 'truth');
    const dareItems = response.body.filter((item: any) => item.type === 'dare');
    const clubItems = response.body.filter((item: any) => item.type === 'club');

    expect(truthItems).toHaveLength(2);
    expect(dareItems).toHaveLength(2);
    expect(clubItems).toHaveLength(3);

    expect(
      truthItems.some(
        (item: any) =>
          item.title ===
          'Qual foi a mentira mais deslavada que você já contou para os seus pais?',
      ),
    ).toBe(true);

    expect(
      dareItems.some(
        (item: any) =>
          item.challenger === 'Pedro Roberto' &&
          item.title ===
            'Ligue para um amigo e fale com sotaque por pelo menos 30 segundos.',
      ),
    ).toBe(true);

    expect(
      clubItems.some(
        (item: any) =>
          item.clubName === 'Clube dos Corajosos' &&
          item.badge === 'Desafio' &&
          item.quote ===
            'Poste uma selfie fazendo a careta mais estranha que conseguir.',
      ),
    ).toBe(true);
  });

  it('deve manter o contrato compatível com o mobile', async () => {
    const scenario = await buildFeedScenario();

    const token = generateToken({
      sub: scenario.users.owner.id,
      email: scenario.users.owner.email,
      name: scenario.users.owner.name,
    });

    const response = await request(app)
      .get('/feed')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);

    const truthItem = response.body.find((item: any) => item.type === 'truth');
    const dareItem = response.body.find((item: any) => item.type === 'dare');
    const clubItem = response.body.find((item: any) => item.type === 'club');

    expect(truthItem).toMatchObject({
      id: expect.any(String),
      type: 'truth',
      title: expect.any(String),
      time: expect.any(String),
      likes: expect.any(Number),
      comments: expect.any(Number),
      participants: expect.any(Array),
      extraCount: expect.any(Number),
    });

    expect(dareItem).toMatchObject({
      id: expect.any(String),
      type: 'dare',
      challenger: expect.any(String),
      title: expect.any(String),
      attemptsLabel: expect.any(String),
      expiresIn: expect.any(String),
      progress: expect.any(Number),
      canRespond: expect.any(Boolean),
      interactionDisabled: expect.any(Boolean),
    });

    expect(dareItem.progress).toBeGreaterThanOrEqual(0);
    expect(dareItem.progress).toBeLessThanOrEqual(1);

    expect(clubItem).toMatchObject({
      id: expect.any(String),
      type: 'club',
      clubName: expect.any(String),
      badge: expect.stringMatching(/^(Verdade|Desafio)$/),
      quote: expect.any(String),
      answersCount: expect.any(Number),
    });
  });

  it('deve incluir resumo de prova quando dare estiver concluido', async () => {
    const scenario = await buildFeedScenario();
    const proof = await prisma.dareProof.create({
      data: {
        dareId: scenario.dares[0].id,
        userId: scenario.dares[0].targetUserId,
        mediaType: ProofMediaType.video,
        fileUrl: 'https://cdn.example.com/proofs/feed-video.mp4',
        durationSeconds: 30,
        text: 'Prova para resumo do feed.',
      },
    });

    await prisma.dare.update({
      where: {
        id: scenario.dares[0].id,
      },
      data: {
        completedAt: proof.createdAt,
      },
    });

    const token = generateToken({
      sub: scenario.users.owner.id,
      email: scenario.users.owner.email,
      name: scenario.users.owner.name,
    });

    const response = await request(app)
      .get('/feed')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);

    const dareItem = response.body.find(
      (item: any) => item.id === scenario.dares[0].id,
    );

    expect(dareItem).toMatchObject({
      id: scenario.dares[0].id,
      type: 'dare',
      status: 'concluded',
      proofId: proof.id,
      proofMediaType: 'video',
      proofFileUrl: 'https://cdn.example.com/proofs/feed-video.mp4',
      proofThumbnailUrl: null,
    });
  });

  it('desativa aceitar desafio quando o usuario autenticado e o autor, nao o alvo', async () => {
    const scenario = await buildFeedScenario();

    const token = generateToken({
      sub: scenario.users.owner.id,
      email: scenario.users.owner.email,
      name: scenario.users.owner.name,
    });

    const response = await request(app)
      .get('/feed')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);

    const receivedDare = response.body.find(
      (item: any) => item.id === scenario.dares[0].id,
    );
    const authoredDare = response.body.find(
      (item: any) => item.id === scenario.dares[1].id,
    );

    expect(receivedDare).toMatchObject({
      type: 'dare',
      canRespond: true,
      interactionDisabled: false,
    });
    expect(authoredDare).toMatchObject({
      type: 'dare',
      canRespond: false,
      interactionDisabled: true,
    });
  });

  it('deve retornar feed vazio quando não houver dados persistidos', async () => {
    const scenario = await buildFeedScenario();
    await resetFeedData();

    const token = generateToken({
      sub: scenario.users.owner.id,
      email: scenario.users.owner.email,
      name: scenario.users.owner.name,
    });

    const response = await request(app)
      .get('/feed')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('pagina itens do feed por cursor e respeita contas privadas e contas excluidas', async () => {
    await resetFeedData({ deleteUsers: true });

    const viewer = await createTestUser({
      name: 'Viewer Feed',
      email: 'viewer-feed-page@test.com',
    });
    const publicAuthor = await createTestUser({
      name: 'Public Author',
      email: 'public-author-feed@test.com',
      isPrivate: false,
    });
    const privateStranger = await createTestUser({
      name: 'Private Stranger',
      email: 'private-stranger-feed@test.com',
      isPrivate: true,
    });
    const privateClubMate = await createTestUser({
      name: 'Private ClubMate',
      email: 'private-clubmate-feed@test.com',
      isPrivate: true,
    });
    const deletedAuthor = await createTestUser({
      name: 'Deleted Author',
      email: 'deleted-author-feed@test.com',
    });

    const sharedClub = await createTestClub({
      createdById: viewer.id,
      name: 'Clube Compartilhado Feed',
    });
    await addUserToClub(sharedClub.id, viewer.id);
    await addUserToClub(sharedClub.id, privateClubMate.id);

    for (let i = 1; i <= 12; i += 1) {
      await createTestTruth({
        authorId: publicAuthor.id,
        targetUserId: viewer.id,
        content: `Verdade paginada #${i}`,
        createdAt: new Date(Date.now() - (20 - i) * 60 * 1000),
      });
    }

    await createTestDare({
      authorId: privateStranger.id,
      targetUserId: publicAuthor.id,
      content: 'Desafio secreto de conta privada sem clube em comum',
    });

    await createTestDare({
      authorId: privateClubMate.id,
      targetUserId: publicAuthor.id,
      content: 'Desafio visivel de conta privada com clube em comum',
    });

    await createTestTruth({
      authorId: deletedAuthor.id,
      targetUserId: viewer.id,
      content: 'Verdade de conta excluida que nao deve aparecer',
    });
    await prisma.user.update({
      where: { id: deletedAuthor.id },
      data: {
        deletedAt: new Date(),
        name: 'Conta excluída',
        email: `deleted_${deletedAuthor.id}_${Date.now()}@deleted.local`,
      },
    });

    const viewerToken = generateToken({
      sub: viewer.id,
      email: viewer.email,
      name: viewer.name,
    });

    const firstPage = await request(app)
      .get('/feed?limit=10')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(firstPage.status).toBe(200);
    expect(firstPage.body.nextCursor).toEqual(expect.any(String));
    const firstPageTruths = firstPage.body.items.filter(
      (i: any) => i.type === 'truth',
    );
    expect(firstPageTruths).toHaveLength(10);

    const serializedFirstPage = JSON.stringify(firstPage.body);
    expect(serializedFirstPage).not.toContain(
      'Desafio secreto de conta privada sem clube em comum',
    );
    expect(serializedFirstPage).not.toContain('Private Stranger');
    expect(serializedFirstPage).toContain(
      'Desafio visivel de conta privada com clube em comum',
    );
    expect(serializedFirstPage).not.toContain(
      'Verdade de conta excluida que nao deve aparecer',
    );
    expect(serializedFirstPage).not.toContain('@');

    const secondPage = await request(app)
      .get(`/feed?limit=10&cursor=${firstPage.body.nextCursor}`)
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(secondPage.status).toBe(200);
    const secondPageTruths = secondPage.body.items.filter(
      (i: any) => i.type === 'truth',
    );
    expect(secondPageTruths).toHaveLength(2);
    expect(secondPage.body.nextCursor).toBeNull();
  });

  it('garante que nenhuma rota publica de feed, detalhes ou comentarios exponha e-mail (@) de terceiros', async () => {
    await resetFeedData({ deleteUsers: true });

    const alice = await createTestUser({
      name: 'Alice Public',
      email: 'alice-secret@test.com',
    });
    const bob = await createTestUser({
      name: 'Bob Target',
      email: 'bob-secret@test.com',
    });
    const charlie = await createTestUser({
      name: 'Charlie Viewer',
      email: 'charlie-viewer@test.com',
    });

    const aliceToken = generateToken({
      sub: alice.id,
      email: alice.email,
      name: alice.name,
    });
    const charlieToken = generateToken({
      sub: charlie.id,
      email: charlie.email,
      name: charlie.name,
    });

    const truthRes = await request(fullApp)
      .post('/truths')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        content: 'Verdade sem vazamento de email',
        targetUserId: bob.id,
      });
    expect(truthRes.status).toBe(201);
    expect(JSON.stringify(truthRes.body.author)).not.toContain('@');
    expect(JSON.stringify(truthRes.body.targetUser)).not.toContain('@');

    const commentRes = await request(fullApp)
      .post(`/truths/${truthRes.body.id}/comments`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        text: 'Comentario sem vazamento de email',
      });
    expect(commentRes.status).toBe(201);
    expect(JSON.stringify(commentRes.body.author)).not.toContain('@');

    const dareRes = await request(fullApp)
      .post('/dares')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        content: 'Desafio sem vazamento de email',
        targetUserId: bob.id,
      });
    expect(dareRes.status).toBe(201);
    expect(JSON.stringify(dareRes.body.author)).not.toContain('@');
    expect(JSON.stringify(dareRes.body.targetUser)).not.toContain('@');

    const commentsListRes = await request(fullApp)
      .get(`/truths/${truthRes.body.id}/comments`)
      .set('Authorization', `Bearer ${charlieToken}`);
    expect(commentsListRes.status).toBe(200);
    expect(JSON.stringify(commentsListRes.body)).not.toContain('@');

    const feedRes = await request(fullApp)
      .get('/feed')
      .set('Authorization', `Bearer ${charlieToken}`);
    expect(feedRes.status).toBe(200);
    expect(JSON.stringify(feedRes.body)).not.toContain('@');

    const usersRes = await request(fullApp)
      .get('/users')
      .set('Authorization', `Bearer ${charlieToken}`);
    expect(usersRes.status).toBe(200);
    expect(JSON.stringify(usersRes.body)).not.toContain('@');
  });
});
