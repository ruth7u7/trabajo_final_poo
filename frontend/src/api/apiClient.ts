import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para agregar token de autenticación y usuario si es necesario
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Agregar información del usuario en headers
    const usuarioStr = localStorage.getItem('usuario')
    if (usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr)
        config.headers['x-user-id'] = usuario.id_usuario?.toString()
        config.headers['x-username'] = usuario.username
      } catch (error) {
        console.error('Error al parsear usuario:', error)
      }
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // El servidor respondió con un código de error
      console.error('Error del servidor:', error.response.data)
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      console.error('Error de red:', error.request)
      
      // Si es un error de conexión, agregar información útil
      if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
        const customError = new Error('No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo en http://localhost:3000')
        ;(customError as any).isConnectionError = true
        return Promise.reject(customError)
      }
    } else {
      // Algo más causó el error
      console.error('Error:', error.message)
    }
    return Promise.reject(error)
  }
)

export default apiClient

