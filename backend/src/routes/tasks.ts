import { Router } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['pending', 'completed']).optional(),
});

router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;

  const page = parseInt((req.query.page as string) || '1', 10);
  const pageSize = parseInt((req.query.pageSize as string) || '10', 10);
  const status = (req.query.status as string | undefined) || undefined;
  const search = (req.query.search as string | undefined) || undefined;

  const where: any = { userId };
  if (status) {
    where.status = status;
  }
  if (search) {
    // SQLite does not support 'mode: insensitive' in Prisma string filters
    where.title = { contains: search };
  }

  const [total, tasks] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  return res.json({
    data: tasks,
    page,
    pageSize,
    total,
    totalPages,
  });
  })
);

router.post(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;

  const parseResult = createTaskSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ message: 'Invalid input', errors: parseResult.error.flatten() });
  }

  const { title, description } = parseResult.data;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      userId,
    },
  });

  return res.status(201).json(task);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);

  const task = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  return res.json(task);
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);

  const parseResult = updateTaskSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ message: 'Invalid input', errors: parseResult.error.flatten() });
  }

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) {
    return res.status(404).json({ message: 'Task not found' });
  }

  const task = await prisma.task.update({
    where: { id },
    data: parseResult.data,
  });

  return res.json(task);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) {
    return res.status(404).json({ message: 'Task not found' });
  }

  await prisma.task.delete({ where: { id } });

  return res.json({ message: 'Task deleted' });
  })
);

router.post(
  '/:id/toggle',
  asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) {
    return res.status(404).json({ message: 'Task not found' });
  }

  const newStatus = existing.status === 'completed' ? 'pending' : 'completed';

  const task = await prisma.task.update({
    where: { id },
    data: { status: newStatus },
  });

  return res.json(task);
  })
);

export default router;

