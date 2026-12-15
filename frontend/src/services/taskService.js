import api from './api.js';

export const getTasks = (filters = {}) => api.get('/tasks', { params: filters }).then((response) => response.data);
export const createTask = (data) => api.post('/tasks', data).then((response) => response.data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then((response) => response.data);
export const updateTaskStatus = (id, status) => api.patch(`/tasks/${id}/status`, { status }).then((response) => response.data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const getOverdueTasks = () => api.get('/tasks/overdue').then((response) => response.data);
