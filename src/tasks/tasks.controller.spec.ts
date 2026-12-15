import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller.js';
import { UpdateTaskStatusUseCase } from './application/update-task-status.use-case.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { OrganizationMemberGuard } from '../auth/guards/organization-member.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { TaskStatus } from './dto/update-task-status.dto.js';

describe('TasksController', () => {
  let tasksController: TasksController;
  const updateTaskStatusUseCase = { execute: vi.fn() };
  const allowAllGuard = { canActivate: () => true };

  beforeEach(async () => {
    updateTaskStatusUseCase.execute.mockReset();

    const testingModule: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: UpdateTaskStatusUseCase, useValue: updateTaskStatusUseCase }],
    })
      // Guard diuji sendiri di spec masing-masing; di sini yang diuji hanya controller.
      .overrideGuard(JwtAuthGuard).useValue(allowAllGuard)
      .overrideGuard(OrganizationMemberGuard).useValue(allowAllGuard)
      .overrideGuard(RolesGuard).useValue(allowAllGuard)
      .compile();

    tasksController = testingModule.get(TasksController);
  });

  it('memakai organizationId dan role dari membership terverifikasi, bukan dari input klien', async () => {
    updateTaskStatusUseCase.execute.mockResolvedValue({ id: 'task-1', organizationId: 'org-1', status: 'DONE' });

    await tasksController.updateStatus(
      'task-1',
      { organizationId: 'org-1', role: 'ADMIN' },
      { status: TaskStatus.DONE },
    );

    expect(updateTaskStatusUseCase.execute).toHaveBeenCalledWith({
      taskId: 'task-1',
      organizationId: 'org-1',
      actorRole: 'ADMIN',
      newStatus: 'DONE',
    });
  });
});
