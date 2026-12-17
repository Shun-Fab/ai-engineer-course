import axios from 'axios'

const api = axios.create({ baseURL: '/api/auth' })

export const signup = (data) => api.post('/signup', data).then(r => r.data)

export const login = (data) => api.post('/login', data).then(r => r.data)

export function setToken(token) {
  localStorage.setItem('token', token)
}

export function getToken() {
  return localStorage.getItem('token')
}

export function removeToken() {
  localStorage.removeItem('token')
}

export function getUsername() {
  return localStorage.getItem('username')
}

export function setUsername(name) {
  localStorage.setItem('username', name)
}

export function removeUsername() {
  localStorage.removeItem('username')
}
