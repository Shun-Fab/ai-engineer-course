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

export const getTransactions = (year, month) =>
  api.get('/transactions', { params: { year, month } }).then(r => r.data)

export const createTransaction = (data) =>
  api.post('/transactions', data).then(r => r.data)

export const updateTransaction = (id, data) =>
  api.put(`/transactions/${id}`, data).then(r => r.data)

export const deleteTransaction = (id) =>
  api.delete(`/transactions/${id}`)

export const getMonthlySummary = (months = 6) =>
  api.get('/transactions/summary', { params: { months } }).then(r => r.data)

export const getBudgetLimits = () =>
  api.get('/budget-limits').then(r => r.data)

export const saveBudgetLimit = (data) =>
  api.post('/budget-limits', data).then(r => r.data)

export const deleteBudgetLimit = (id) =>
  api.delete(`/budget-limits/${id}`)

export const getRecurringTransactions = () =>
  api.get('/recurring-transactions').then(r => r.data)

export const createRecurringTransaction = (data) =>
  api.post('/recurring-transactions', data).then(r => r.data)

export const updateRecurringTransaction = (id, data) =>
  api.put(`/recurring-transactions/${id}`, data).then(r => r.data)

export const deleteRecurringTransaction = (id) =>
  api.delete(`/recurring-transactions/${id}`)

export const generateRecurring = (year, month) =>
  api.post('/recurring-transactions/generate', null, { params: { year, month } })
