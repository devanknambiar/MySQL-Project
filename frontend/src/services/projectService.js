import api from './api.js';

export const getProjects = () => api.get('/projects').then((response) => response.data);
export const getProject = (id) => api.get(`/projects/${id}`).then((response) => response.data);
export const getProjectTasks = (id) => api.get(`/projects/${id}/tasks`).then((response) => response.data);
export const createProject = (data) => api.post('/projects', data).then((response) => response.data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data).then((response) => response.data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
