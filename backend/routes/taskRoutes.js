import { Router } from 'express';
import { body } from 'express-validator';
import asyncHandler from '../utils/asyncHandler.js';
import validateRequest from '../middleware/validateRequest.js';
import { idParam, taskInput, taskFilters } from '../utils/validators.js';
import * as controller from '../controllers/taskController.js';

const router = Router();
router.get('/', taskFilters, validateRequest, asyncHandler(controller.list));
router.get('/filter', taskFilters, validateRequest, asyncHandler(controller.list));
router.get('/overdue', asyncHandler(controller.listOverdue));
router.get('/:id', idParam, validateRequest, asyncHandler(controller.get));
router.post('/', taskInput, validateRequest, asyncHandler(controller.create));
router.put('/:id', idParam, taskInput, validateRequest, asyncHandler(controller.update));
router.patch('/:id/status', idParam, body('status').isIn(['TODO', 'IN_PROGRESS', 'DONE']), validateRequest, asyncHandler(controller.updateStatus));
router.delete('/:id', idParam, validateRequest, asyncHandler(controller.remove));
export default router;
