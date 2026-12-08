import { Injectable } from '@nestjs/common';
import { ITaskRepository } from '../domain/task.repository.interface.js';
import { Task } from '../domain/task.entity.js';

@Injectable()
export class InMemoryTaskRepository implements ITaskRepository {
    // Data dummy awal untuk simulasi 2 organisasi berbeda (Anti-IDOR test!)
    private tasks: Task[] = [
        new Task('task-1', 'org-maju-jaya', 'Setup Server', 'DONE'),
        new Task('task-2', 'org-sejahtera', 'Desain UI', 'TODO'),
    ];

    async findByIdAndOrg(taskId: string, organizationId: string): Promise<Task | null> {
        return this.tasks.find(t => t.id === taskId && t.organizationId === organizationId) || null;
    }

    async save(task: Task): Promise<void> {
        const index = this.tasks.findIndex(t => t.id === task.id);
        if (index !== -1) this.tasks[index] = task;
    }
}