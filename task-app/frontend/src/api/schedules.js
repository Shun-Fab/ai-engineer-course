import axios from 'axios'
import { getToken } from './auth'

const api = axios.create({ baseURL: '/api/schedules' })

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getSchedules = (year, month) =>
  api.get('', { params: { year, month } }).then((r) => r.data)

export const createSchedule = (data) =>
  api.post('', data).then((r) => r.data)

export const updateSchedule = (id, data) =>
  api.put(`/${id}`, data).then((r) => r.data)

export const deleteSchedule = (id) =>
  api.delete(`/${id}`)
