import { Injectable } from '@nestjs/common';
import { TaskStatus } from './dto/update-task-status.dto.js';

@Injectable()
export class TasksService {
    updateStatus(taskId: string, status: TaskStatus)
    {
        return {
            taskId,
            status,
            updatedAt: new Date().toISOString()
        }
    }
}
