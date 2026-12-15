import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import * as controller from '../controllers/reportController.js';

const router = Router();
router.get('/employee-workload', asyncHandler(controller.employeeWorkload));
router.get('/project-completion', asyncHandler(controller.projectCompletion));
router.get('/overdue', asyncHandler(controller.overdue));
router.get('/employee-ranking', asyncHandler(controller.employeeRanking));
router.get('/additional', asyncHandler(controller.additional));
export default router;
