import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import apiClient from '@/api/apiClient'
import { useToast } from '@/components/ui/use-toast'

interface Rol {
  id_rol: number
  nombre_rol: string
  descripcion?: string
}

interface Usuario {
  id_usuario: number
  nombre_completo: string
  username: string
  email?: string
  dni: string
  telefono?: string
  activo: boolean
  roles: Rol[]
}

interface AuthContextType {
  usuario: Usuario | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  hasRole: (roleName: string) => boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Cargar usuario desde localStorage al iniciar
  useEffect(() => {
    const storedUser = localStorage.getItem('usuario')
    if (storedUser) {
      try {
        setUsuario(JSON.parse(storedUser))
        // Configurar token si existe
        const token = localStorage.getItem('token')
        if (token) {
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
      } catch (error) {
        console.error('Error al cargar usuario:', error)
        localStorage.removeItem('usuario')
        localStorage.removeItem('token')
      }
    }
    setLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const { data } = await apiClient.post('/auth/login', {
        username,
        password,
      })

      if (data.usuario) {
        setUsuario(data.usuario)
        localStorage.setItem('usuario', JSON.stringify(data.usuario))
        // Marcar que se acaba de hacer login para mostrar bienvenida
        sessionStorage.setItem('showWelcome', 'true')
        
        // Si hay token, guardarlo
        if (data.token) {
          localStorage.setItem('token', data.token)
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        }
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Error al iniciar sesión'
      toast({
        title: 'Error de autenticación',
        description: message,
        variant: 'destructive',
      })
      throw error
    }
  }

  const logout = () => {
    setUsuario(null)
    localStorage.removeItem('usuario')
    localStorage.removeItem('token')
    delete apiClient.defaults.headers.common['Authorization']
    toast({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión correctamente',
    })
  }

  const hasRole = (roleName: string): boolean => {
    if (!usuario || !usuario.roles) return false
    return usuario.roles.some((rol) => rol.nombre_rol === roleName)
  }

  const isAdmin = hasRole('ADMIN')

  return (
    <AuthContext.Provider
      value={{
        usuario,
        loading,
        login,
        logout,
        isAuthenticated: !!usuario,
        hasRole,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return context
}

