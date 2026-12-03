

import { API_URL } from '../api.js'

const apiRequest = async (endpoint, options = {}) => {
  try {
    const token = localStorage.getItem('token')

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)

    return {
      data,
      ok: response.ok,
      status: response.status,
      message: data?.message || '',
    }

  } catch (error) {
    console.error('Error en la solicitud:', error)

    return {
      data: null,
      ok: false,
      status: 0,
      message: 'No fue posible conectar con el servidor',
    }
  }
}

export { apiRequest }

