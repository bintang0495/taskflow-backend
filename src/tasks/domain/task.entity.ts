import { ForbiddenException } from '@nestjs/common';

export type TaskStatusType = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type OrgRoleType = 'OWNER' | 'ADMIN' | 'MEMBER';

export class Task {
    constructor(
        public readonly id: string,
        public readonly organizationId: string,
        public readonly title: string,
        public status: TaskStatusType,
    ) {}

    // Aturan berlaku di entity, bukan di Controller/Service
    changeStatus(newStatus: TaskStatusType, actorRole: OrgRoleType): void {
        if (actorRole === 'MEMBER' && this.status === 'DONE' && newStatus !== 'DONE') {
            throw new ForbiddenException('Hanya OWNER dan ADMIN yang dapat mengubah status Task yang sudah DONE');
        }
        this.status = newStatus;
    }
}