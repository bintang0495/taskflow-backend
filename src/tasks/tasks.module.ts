import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { UpdateTaskStatusUseCase } from './application/update-task-status.use-case.js';
import { TASK_REPOSITORY } from './domain/task.repository.interface.js';
import { InMemoryTaskRepository } from './infrastructure/in-memory-task.repository.js';


@Module({
  controllers: [TasksController],
  providers: [
    UpdateTaskStatusUseCase,
    {
      provide: TASK_REPOSITORY,
      useClass: InMemoryTaskRepository,
    }
  ]
})
export class TasksModule {}
