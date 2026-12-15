import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import validateRequest from '../middleware/validateRequest.js';
import { employeeInput, idParam } from '../utils/validators.js';
import * as controller from '../controllers/employeeController.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
router.get('/:id/tasks', idParam, validateRequest, asyncHandler(controller.listTasks));
router.get('/:id', idParam, validateRequest, asyncHandler(controller.get));
router.post('/', employeeInput, validateRequest, asyncHandler(controller.create));
router.put('/:id', idParam, employeeInput, validateRequest, asyncHandler(controller.update));
router.delete('/:id', idParam, validateRequest, asyncHandler(controller.remove));
export default router;
