import { Body, Controller, Param, Patch, Headers } from '@nestjs/common';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import type { OrgRoleType } from './domain/task.entity.js';
import { UpdateTaskStatusUseCase } from './application/update-task-status.use-case.js';


@Controller('organizations/:orgId/tasks')
export class TasksController {
    constructor(private readonly updateTaskStatusUseCase: UpdateTaskStatusUseCase) {}

    @Patch(':taskId/status')
    updateStatus(
        @Param('orgId') orgId: string,
        @Param('taskId') taskId: string,
        @Headers('x-mock-role') role: OrgRoleType = 'MEMBER',
        @Body() dto: UpdateTaskStatusDto
    ) {
        return this.updateTaskStatusUseCase.execute({
            taskId,
            organizationId: orgId,
            actorRole: role,
            newStatus: dto.status
        });
    }

}
