import api from './api.js';

export const getDashboardSummary = () => api.get('/dashboard/summary').then((response) => response.data);
export const getWorkload = () => api.get('/dashboard/workload').then((response) => response.data);
export const getCompletion = () => api.get('/dashboard/completion').then((response) => response.data);
export const getPriorityDistribution = () => api.get('/dashboard/priority').then((response) => response.data);
export const getEmployeeWorkloadReport = () => api.get('/reports/employee-workload').then((response) => response.data);
export const getProjectCompletionReport = () => api.get('/reports/project-completion').then((response) => response.data);
export const getOverdueReport = () => api.get('/reports/overdue').then((response) => response.data);
export const getEmployeeRanking = () => api.get('/reports/employee-ranking').then((response) => response.data);
export const getAdditionalReports = () => api.get('/reports/additional').then((response) => response.data);
