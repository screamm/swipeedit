import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { db } from '../db/init';
import { AppError } from '../middleware/errorHandler';
import { v4 as uuidv4 } from 'crypto';

const router = Router();

// Get all projects
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const projects = db
      .prepare(`
        SELECT id, title, thumbnail, type, category, tags, is_favorite, created_at, updated_at
        FROM projects
        WHERE user_id = ?
        ORDER BY updated_at DESC
      `)
      .all(req.userId);

    res.json({
      status: 'success',
      data: { projects },
    });
  } catch (error) {
    next(error);
  }
});

// Get single project
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const project: any = db
      .prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.userId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    // Parse JSON fields
    if (project.canvas_data) {
      project.canvas_data = JSON.parse(project.canvas_data);
    }
    if (project.tags) {
      project.tags = JSON.parse(project.tags);
    }

    res.json({
      status: 'success',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
});

// Create project
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, thumbnail, type, category, tags, canvas_data } = req.body;

    const projectId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT INTO projects (
        id, user_id, title, thumbnail, type, category, tags, canvas_data, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      projectId,
      req.userId,
      title,
      thumbnail || null,
      type,
      category || null,
      tags ? JSON.stringify(tags) : null,
      canvas_data ? JSON.stringify(canvas_data) : null,
      now,
      now
    );

    const project = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId);

    res.status(201).json({
      status: 'success',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
});

// Update project
router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const allowedFields = ['title', 'thumbnail', 'type', 'category', 'tags', 'is_favorite', 'canvas_data'];
    const updates: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(req.body)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = ?`);
        if (key === 'tags' || key === 'canvas_data') {
          values.push(typeof value === 'string' ? value : JSON.stringify(value));
        } else {
          values.push(value);
        }
      }
    }

    if (updates.length === 0) {
      throw new AppError('No valid updates provided', 400);
    }

    updates.push('updated_at = ?');
    values.push(Date.now());
    values.push(req.params.id);
    values.push(req.userId);

    const result = db.prepare(`
      UPDATE projects
      SET ${updates.join(', ')}
      WHERE id = ? AND user_id = ?
    `).run(...values);

    if (result.changes === 0) {
      throw new AppError('Project not found', 404);
    }

    const project = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(req.params.id);

    res.json({
      status: 'success',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
});

// Delete project
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const result = db
      .prepare('DELETE FROM projects WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.userId);

    if (result.changes === 0) {
      throw new AppError('Project not found', 404);
    }

    res.json({
      status: 'success',
      message: 'Project deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;