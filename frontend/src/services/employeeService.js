import api from './api.js';

export const getEmployees = () => api.get('/employees').then((response) => response.data);
export const getEmployee = (id) => api.get(`/employees/${id}`).then((response) => response.data);
export const getEmployeeTasks = (id) => api.get(`/employees/${id}/tasks`).then((response) => response.data);
export const createEmployee = (data) => api.post('/employees', data).then((response) => response.data);
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, data).then((response) => response.data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
