import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import Layout from '@/components/shared/Layout'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import Dashboard from '@/pages/dashboard/Dashboard'
import JuntasList from '@/pages/juntas/JuntasList'
import JuntaDetail from '@/pages/juntas/JuntaDetail'
import ParticipantesList from '@/pages/participantes/ParticipantesList'
import RondasList from '@/pages/rondas/RondasList'
import Calendario from '@/pages/calendario/Calendario'
import PagosList from '@/pages/pagos/PagosList'
import Reportes from '@/pages/reportes/Reportes'
import Configuracion from '@/pages/configuracion/Configuracion'
import Login from '@/pages/auth/Login'

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="juntas" element={<JuntasList />} />
          <Route path="juntas/:id" element={<JuntaDetail />} />
          <Route path="participantes" element={<ParticipantesList />} />
          <Route path="rondas" element={<RondasList />} />
          <Route path="calendario" element={<Calendario />} />
          <Route path="pagos" element={<PagosList />} />
          <Route path="reportes" element={<Reportes />} />
          <Route
            path="configuracion"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <Configuracion />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}

export default App

