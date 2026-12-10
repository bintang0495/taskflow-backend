import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ITaskRepository } from '../domain/task.repository.interface.js';
import { Task, TaskStatusType } from '../domain/task.entity.js';

@Injectable()
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByIdAndOrg(taskId: string, organizationId: string): Promise<Task | null> {
    const record = await this.prisma.task.findFirst({
      where: { id: taskId, organizationId },
    });
    if (!record) return null;

    return new Task(
      record.id,
      record.organizationId,
      record.title,
      record.status as TaskStatusType,
    );
  }

  async save(task: Task): Promise<void> {
    await this.prisma.task.update({
      where: { id: task.id },
      data: { status: task.status },
    });
  }
}