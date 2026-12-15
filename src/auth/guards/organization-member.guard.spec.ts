import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { OrganizationMemberGuard } from './organization-member.guard.js';
import type { IOrganizationMemberRepository } from '../domain/organization-member.repository.interface.js';
import type { OrganizationMembership } from '../domain/organization-membership.js';

const MAJU_JAYA_ID = 'org-maju-jaya';
const SEJAHTERA_ID = 'org-sejahtera';

// Fake: Budi hanya anggota Maju Jaya (sebagai ADMIN).
class FakeOrganizationMemberRepository implements IOrganizationMemberRepository {
  async findMembership(userId: string, organizationId: string): Promise<OrganizationMembership | null> {
    const isBudiInMajuJaya = userId === 'budi' && organizationId === MAJU_JAYA_ID;
    return isBudiInMajuJaya ? { organizationId: MAJU_JAYA_ID, role: 'ADMIN' } : null;
  }
}

// Objek request tiruan: hanya berisi properti yang dibaca guard.
interface RequestDouble {
  authenticatedUser?: { userId: string };
  organizationMembership?: OrganizationMembership;
  params: Record<string, string>;
}

function createExecutionContext(request: RequestDouble): ExecutionContext {
  return { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext;
}

describe('OrganizationMemberGuard', () => {
  const organizationMemberGuard = new OrganizationMemberGuard(new FakeOrganizationMemberRepository());

  it('mengizinkan anggota dan menulis membership ke request', async () => {
    const request: RequestDouble = { authenticatedUser: { userId: 'budi' }, params: { organizationId: MAJU_JAYA_ID } };

    const isAllowed = await organizationMemberGuard.canActivate(createExecutionContext(request));

    expect(isAllowed).toBe(true);
    expect(request.organizationMembership).toEqual({
      organizationId: MAJU_JAYA_ID,
      role: 'ADMIN',
    });
  });

  it('IDOR: menolak user yang valid tetapi mengakses organisasi lain', async () => {
    const request: RequestDouble = { authenticatedUser: { userId: 'budi' }, params: { organizationId: SEJAHTERA_ID } };

    await expect(
      organizationMemberGuard.canActivate(createExecutionContext(request)),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('memakai respons yang sama untuk organisasi yang tidak ada', async () => {
    const request: RequestDouble = { authenticatedUser: { userId: 'budi' }, params: { organizationId: 'org-tidak-ada' } };

    await expect(
      organizationMemberGuard.canActivate(createExecutionContext(request)),
    ).rejects.toMatchObject({ message: 'Tidak memiliki akses ke organisasi ini' });
  });

  it('menolak request yang belum terautentikasi dengan 401', async () => {
    const request: RequestDouble = { params: { organizationId: MAJU_JAYA_ID } };

    await expect(
      organizationMemberGuard.canActivate(createExecutionContext(request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
