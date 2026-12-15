import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TASK_REPOSITORY } from '../domain/task.repository.interface.js';
import type { ITaskRepository } from '../domain/task.repository.interface.js';
import { OrgRoleType } from '../../tasks/domain/task.entity.js';
import { TaskStatusType } from '../domain/task.entity.js';

@Injectable()
export class UpdateTaskStatusUseCase {
  constructor(
    @Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository,
  ) {}

  async execute(input: {
    taskId: string;
    organizationId: string;
    actorRole: OrgRoleType;
    newStatus: TaskStatusType;
  }) {
    const task = await this.taskRepo.findByIdAndOrg(input.taskId, input.organizationId);
    if (!task) {
      throw new NotFoundException('Task tidak ditemukan di organisasi ini');
    }

    task.changeStatus(input.newStatus, input.actorRole);
    await this.taskRepo.save(task);

    return {
      id: task.id,
      organizationId: task.organizationId,
      status: task.status,
    };
  }
}