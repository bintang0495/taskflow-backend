import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';
import { USER_REPOSITORY } from '../src/auth/domain/user.repository.interface.js';
import type { IUserRepository, UserCredentials } from '../src/auth/domain/user.repository.interface.js';
import { ORGANIZATION_MEMBER_REPOSITORY } from '../src/auth/domain/organization-member.repository.interface.js';
import type { IOrganizationMemberRepository } from '../src/auth/domain/organization-member.repository.interface.js';
import type { OrganizationMembership } from '../src/auth/domain/organization-membership.js';
import { TASK_REPOSITORY } from '../src/tasks/domain/task.repository.interface.js';
import { InMemoryTaskRepository } from '../src/tasks/infrastructure/in-memory-task.repository.js';

const PASSWORD = 'Password123!';
const MAJU_JAYA_ID = 'org-maju-jaya';
const SEJAHTERA_ID = 'org-sejahtera';
const DONE_TASK_URL = `/organizations/${MAJU_JAYA_ID}/tasks/task-1/status`;

const passwordHash = bcrypt.hashSync(PASSWORD, 4);
const usersByEmail = new Map<string, UserCredentials>([
  ['member@majujaya.com', { id: 'user-member', email: 'member@majujaya.com', passwordHash }],
  ['admin@majujaya.com', { id: 'user-admin', email: 'admin@majujaya.com', passwordHash }],
]);

class FakeUserRepository implements IUserRepository {
  async findCredentialsByEmail(email: string) {
    return usersByEmail.get(email) ?? null;
  }
}

class FakeOrganizationMemberRepository implements IOrganizationMemberRepository {
  private readonly roleByUserId: Record<string, OrganizationMembership['role']> = {
    'user-member': 'MEMBER',
    'user-admin': 'ADMIN',
  };

  async findMembership(userId: string, organizationId: string) {
    const role = this.roleByUserId[userId];
    return role && organizationId === MAJU_JAYA_ID ? { organizationId, role } : null;
  }
}

describe('Auth (e2e, tanpa database)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(USER_REPOSITORY).useValue(new FakeUserRepository())
      .overrideProvider(ORGANIZATION_MEMBER_REPOSITORY).useValue(new FakeOrganizationMemberRepository())
      .overrideProvider(TASK_REPOSITORY).useValue(new InMemoryTaskRepository())
      .compile();

    app = testingModule.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function loginAs(email: string) {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/auth/login').send({ email, password: PASSWORD }).expect(200);
    return agent;
  }

  it('1. tanpa cookie -> 401', async () => {
    await request(app.getHttpServer()).patch(DONE_TASK_URL).send({ status: 'TODO' }).expect(401);
  });

  it('2. login berhasil: body tanpa token/hash, cookie HttpOnly + SameSite=Lax', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'member@majujaya.com', password: PASSWORD })
      .expect(200);

    expect(response.body).toEqual({ id: 'user-member', email: 'member@majujaya.com' });

    const setCookieHeader = (response.headers['set-cookie'] as unknown as string[]).join(';');
    expect(setCookieHeader).toContain('access_token=');
    expect(setCookieHeader).toContain('HttpOnly');
    expect(setCookieHeader).toContain('SameSite=Lax');
    expect(setCookieHeader).not.toContain('Secure'); // Secure hanya di production
  });

  it('3. password salah dan email tak dikenal -> 401 dengan pesan yang sama', async () => {
    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/login').send({ email: 'member@majujaya.com', password: 'salah' }).expect(401);
    const unknownEmail = await request(app.getHttpServer())
      .post('/auth/login').send({ email: 'hantu@majujaya.com', password: PASSWORD }).expect(401);

    expect(wrongPassword.body.message).toBe('Email atau password salah');
    expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
  });

  it('4. /auth/me mengenali cookie', async () => {
    const memberAgent = await loginAs('member@majujaya.com');
    const response = await memberAgent.get('/auth/me').expect(200);
    expect(response.body).toEqual({ userId: 'user-member' });
  });

  it('5. role dari database: MEMBER ditolak aturan domain walau mengirim header x-mock-role: ADMIN', async () => {
    const memberAgent = await loginAs('member@majujaya.com');
    await memberAgent.patch(DONE_TASK_URL).set('x-mock-role', 'ADMIN').send({ status: 'TODO' }).expect(403);
  });

  it('6. ADMIN boleh mengubah task DONE', async () => {
    const adminAgent = await loginAs('admin@majujaya.com');
    const response = await adminAgent.patch(DONE_TASK_URL).send({ status: 'TODO' }).expect(200);
    expect(response.body).toMatchObject({ id: 'task-1', organizationId: MAJU_JAYA_ID, status: 'TODO' });
  });

  it('7. IDOR: user valid mengakses organisasi lain -> 403', async () => {
    const adminAgent = await loginAs('admin@majujaya.com');
    const response = await adminAgent
      .patch(`/organizations/${SEJAHTERA_ID}/tasks/task-2/status`)
      .send({ status: 'DONE' })
      .expect(403);
    expect(response.body.message).toBe('Tidak memiliki akses ke organisasi ini');
  });

  it('8. cookie yang dirusak -> 401', async () => {
    await request(app.getHttpServer())
      .patch(DONE_TASK_URL)
      .set('Cookie', 'access_token=token.yang.dipalsukan')
      .send({ status: 'TODO' })
      .expect(401);
  });

  it('9. logout menghapus cookie', async () => {
    const memberAgent = await loginAs('member@majujaya.com');
    const response = await memberAgent.post('/auth/logout').expect(204);
    expect((response.headers['set-cookie'] as unknown as string[]).join(';')).toMatch(/access_token=;/);
    await memberAgent.get('/auth/me').expect(401);
  });

  it('10. body login tidak valid -> 400 (ValidationPipe)', async () => {
    await request(app.getHttpServer()).post('/auth/login').send({ email: 'bukan-email', password: PASSWORD }).expect(400);
  });
});
