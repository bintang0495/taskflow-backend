import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskStatusUseCase } from './application/update-task-status.use-case.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { OrganizationMemberGuard } from '../auth/guards/organization-member.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CurrentOrganizationMembership } from '../auth/decorators/current-membership.decorator.js';
import type { OrganizationMembership } from '../auth/domain/organization-membership.js';

@Controller('organizations/:organizationId/tasks')
@UseGuards(JwtAuthGuard, OrganizationMemberGuard, RolesGuard)
export class TasksController {
    constructor(private readonly updateTaskStatusUseCase: UpdateTaskStatusUseCase) {}

    @Patch(':taskId/status')
    updateStatus(
        @Param('taskId') taskId: string,
        @CurrentOrganizationMembership() organizationMembership: OrganizationMembership,
        @Body() updateTaskStatusDto: UpdateTaskStatusDto,
    ) {
        return this.updateTaskStatusUseCase.execute({
            taskId,
            organizationId: organizationMembership.organizationId, // sudah diverifikasi guard
            actorRole: organizationMembership.role,                // dari database, bukan dari header
            newStatus: updateTaskStatusDto.status,
        });
    }
}
