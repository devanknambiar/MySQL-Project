import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import db from './config/db.js';
import employeeRoutes from './routes/employeeRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const clientOrigins = [clientOrigin];
if (['http://localhost:5173', 'http://127.0.0.1:5173'].includes(clientOrigin)) {
  clientOrigins.push(
    clientOrigin === 'http://localhost:5173' ? 'http://127.0.0.1:5173' : 'http://localhost:5173'
  );
}
app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res, next) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.use('/api/employees', employeeRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use((req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(errorHandler);

export default app;
