import { useState, useEffect } from 'react'
import { supabase } from '@/api/supabaseClient'

/**
 * Componente de ejemplo que muestra cómo usar Supabase en React
 * Este es un ejemplo básico que puedes usar como referencia
 */
export default function EjemploSupabase() {
  const [todos, setTodos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function getTodos() {
      try {
        setLoading(true)
        const { data, error: fetchError } = await supabase
          .from('todos')
          .select('*')

        if (fetchError) {
          throw fetchError
        }

        if (data && data.length > 0) {
          setTodos(data)
        } else {
          setTodos([])
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos')
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    getTodos()
  }, [])

  if (loading) {
    return <div className="p-4">Cargando...</div>
  }

  if (error) {
    return (
      <div className="p-4 text-red-600">
        Error: {error}
        <p className="text-sm text-gray-600 mt-2">
          Asegúrate de que la tabla 'todos' existe en tu base de datos de Supabase
        </p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Ejemplo de uso de Supabase</h2>
      {todos.length === 0 ? (
        <p className="text-gray-600">No hay elementos en la tabla 'todos'</p>
      ) : (
        <ul className="list-disc list-inside space-y-2">
          {todos.map((todo) => (
            <li key={todo.id || todo.created_at}>
              {JSON.stringify(todo)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

