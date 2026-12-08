import { Task } from './task.entity.js';

export const TASK_REPOSITORY = 'TASK_REPOSITORY';

export interface ITaskRepository {
    findByIdAndOrg(taskId: string, organizationId: string): Promise<Task | null>;
    save(task: Task): Promise<void>;
}