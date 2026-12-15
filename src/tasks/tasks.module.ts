import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { UpdateTaskStatusUseCase } from './application/update-task-status.use-case.js';
import { TASK_REPOSITORY } from './domain/task.repository.interface.js';
import { PrismaTaskRepository } from './infrastructure/prisma-task.repository.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [TasksController],
  providers: [
    UpdateTaskStatusUseCase,
    {
      provide: TASK_REPOSITORY,
      useClass: PrismaTaskRepository,
    },
  ],
})
export class TasksModule {}
