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

export const savePomodoroRecord = (data) => api.post('/pomodoro', data).then(r => r.data)

export const getPomodoroByDate = (date) => api.get('/pomodoro', { params: { date } }).then(r => r.data)

export const getPomodoroByRange = (start, end) => api.get('/pomodoro/range', { params: { start, end } }).then(r => r.data)

export const getPomodoroByTask = (taskId) => api.get(`/pomodoro/task/${taskId}`).then(r => r.data)

export const getPomodoroSummary = () => api.get('/pomodoro/summary').then(r => r.data)
