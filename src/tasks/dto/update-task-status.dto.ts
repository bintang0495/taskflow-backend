import { IsEnum } from 'class-validator';

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export class UpdateTaskStatusDto {
    @IsEnum(TaskStatus, { message: 'Status must be one of TODO, IN_PROGRESS, or DONE' })
    status: TaskStatus;
}