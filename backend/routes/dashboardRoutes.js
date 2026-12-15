import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import * as controller from '../controllers/dashboardController.js';

const router = Router();
router.get('/summary', asyncHandler(controller.getSummary));
router.get('/workload', asyncHandler(controller.getWorkload));
router.get('/completion', asyncHandler(controller.getCompletion));
router.get('/priority', asyncHandler(controller.getPriority));
export default router;
