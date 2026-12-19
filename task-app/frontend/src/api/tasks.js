import axios from 'axios'
import { getToken } from './auth'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const getTasks = () => api.get('/tasks').then(r => r.data)

export const createTask = (data) => api.post('/tasks', data).then(r => r.data)

export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then(r => r.data)

export const deleteTask = (id) => api.delete(`/tasks/${id}`)

export const batchUpdateTasks = (items) => api.patch('/tasks/batch', items)

export const getColumns = () => api.get('/columns').then(r => r.data)

export const createColumn = (label) => api.post('/columns', { label }).then(r => r.data)

export const updateColumn = (id, label) => api.put(`/columns/${id}`, { label }).then(r => r.data)

export const deleteColumn = (id) => api.delete(`/columns/${id}`)

export const reorderColumns = (orderedIds) => api.patch('/columns/reorder', orderedIds)

export const archiveTask = (id) => api.patch(`/tasks/${id}/archive`).then(r => r.data)

export const restoreTask = (id) => api.patch(`/tasks/${id}/restore`).then(r => r.data)

export const getArchivedTasks = () => api.get('/tasks/archived').then(r => r.data)
