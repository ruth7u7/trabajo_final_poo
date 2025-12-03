import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Settings,
  Users,
  Shield,
  User,
  Bell,
  Database,
  Palette,
  FileText,
  Download,
  Upload,
  Save,
  Key,
  Mail,
  Phone,
  Globe
} from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { useToast } from '@/components/ui/use-toast'

export default function Configuracion() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Configuración</h1>
        <p className="text-muted-foreground mt-2">
          Gestiona usuarios, roles, preferencias y configuraciones del sistema
        </p>
      </div>

      {/* Tabs de configuración */}
      <Tabs defaultValue="perfil" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="perfil" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Mi Perfil</span>
          </TabsTrigger>
          <TabsTrigger value="usuarios" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Usuarios</span>
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Roles</span>
          </TabsTrigger>
          <TabsTrigger value="preferencias" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Preferencias</span>
          </TabsTrigger>
          <TabsTrigger value="sistema" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Sistema</span>
          </TabsTrigger>
        </TabsList>

        {/* Contenido de las pestañas */}
        <TabsContent value="perfil">
          <PerfilTab />
        </TabsContent>

        <TabsContent value="usuarios">
          <UsuariosTab />
        </TabsContent>

        <TabsContent value="roles">
          <RolesTab />
        </TabsContent>

        <TabsContent value="preferencias">
          <PreferenciasTab />
        </TabsContent>

        <TabsContent value="sistema">
          <SistemaTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Pestaña: Mi Perfil
function PerfilTab() {
  const [formData, setFormData] = useState({
    nombre_completo: 'Usuario Actual',
    email: 'usuario@example.com',
    telefono: '+51 999 999 999',
    username: 'usuario',
  })
  const { toast } = useToast()

  const handleSave = () => {
    toast({
      title: 'Perfil actualizado',
      description: 'Tus datos han sido guardados correctamente',
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Información Personal
          </CardTitle>
          <CardDescription>
            Actualiza tu información personal y de contacto
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre Completo</Label>
            <Input
              id="nombre"
              value={formData.nombre_completo}
              onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Nombre de Usuario</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
          </div>
          <Button onClick={handleSave} className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Guardar Cambios
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Cambiar Contraseña
          </CardTitle>
          <CardDescription>
            Actualiza tu contraseña para mantener tu cuenta segura
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password-actual">Contraseña Actual</Label>
            <Input id="password-actual" type="password" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password-nueva">Nueva Contraseña</Label>
            <Input id="password-nueva" type="password" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password-confirmar">Confirmar Nueva Contraseña</Label>
            <Input id="password-confirmar" type="password" />
          </div>
          <Button variant="outline" className="w-full sm:w-auto">
            Cambiar Contraseña
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Usuarios
function UsuariosTab() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const { toast } = useToast()

  // TODO: Implementar servicio de usuarios
  const usuarios = [
    { id: 1, nombre: 'Juan Pérez', email: 'juan@example.com', activo: true },
    { id: 2, nombre: 'María García', email: 'maria@example.com', activo: true },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Gestión de Usuarios
              </CardTitle>
              <CardDescription>
                Administra los usuarios del sistema
              </CardDescription>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Users className="mr-2 h-4 w-4" />
              Nuevo Usuario
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="text-sm text-muted-foreground">
              {usuarios.length} usuario(s) encontrado(s)
            </div>
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Lista de usuarios (en desarrollo)</p>
              <p className="text-xs mt-2">
                CRUD completo de usuarios próximamente
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Roles
function RolesTab() {
  const { toast } = useToast()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Gestión de Roles
          </CardTitle>
          <CardDescription>
            Administra los roles y permisos del sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="text-base">ADMIN</CardTitle>
                <CardDescription>
                  Administrador del sistema con acceso completo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Permisos: Crear, editar, eliminar juntas, usuarios, roles
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-base">SOCIO</CardTitle>
                <CardDescription>
                  Socio o participante regular de las juntas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Permisos: Ver juntas, registrar pagos, ver reportes propios
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="pt-4 border-t">
            <Button variant="outline">
              <Shield className="mr-2 h-4 w-4" />
              Gestionar Asignación de Roles
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Preferencias
function PreferenciasTab() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [notificaciones, setNotificaciones] = useState({
    email: true,
    push: false,
    recordatorios: true,
  })
  const { toast } = useToast()

  const handleSavePreferences = () => {
    toast({
      title: 'Preferencias guardadas',
      description: 'Tus preferencias han sido actualizadas',
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Apariencia
          </CardTitle>
          <CardDescription>
            Personaliza la apariencia de la aplicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tema</Label>
            <div className="flex gap-2">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                onClick={() => setTheme('light')}
                className="flex-1"
              >
                Claro
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                onClick={() => setTheme('dark')}
                className="flex-1"
              >
                Oscuro
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                onClick={() => setTheme('system')}
                className="flex-1"
              >
                Sistema
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Tema actual: {resolvedTheme === 'dark' ? 'Oscuro' : 'Claro'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificaciones
          </CardTitle>
          <CardDescription>
            Configura cómo y cuándo recibir notificaciones
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones por Email</Label>
              <p className="text-sm text-muted-foreground">
                Recibe notificaciones importantes por correo
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificaciones.email}
              onChange={(e) => setNotificaciones({ ...notificaciones, email: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones Push</Label>
              <p className="text-sm text-muted-foreground">
                Recibe notificaciones en tiempo real
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificaciones.push}
              onChange={(e) => setNotificaciones({ ...notificaciones, push: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Recordatorios de Pagos</Label>
              <p className="text-sm text-muted-foreground">
                Recibe recordatorios antes de fechas de pago
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificaciones.recordatorios}
              onChange={(e) => setNotificaciones({ ...notificaciones, recordatorios: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
          <Button onClick={handleSavePreferences} className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Guardar Preferencias
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Idioma y Región
          </CardTitle>
          <CardDescription>
            Configura el idioma y formato de fechas/números
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Idioma</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Formato de Fecha</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="dd/mm/yyyy">DD/MM/YYYY</option>
              <option value="mm/dd/yyyy">MM/DD/YYYY</option>
              <option value="yyyy-mm-dd">YYYY-MM-DD</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Zona Horaria</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="America/Lima">Lima, Perú (GMT-5)</option>
              <option value="America/New_York">New York (GMT-5)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Sistema
function SistemaTab() {
  const { toast } = useToast()

  const handleExport = () => {
    toast({
      title: 'Exportación iniciada',
      description: 'Los datos se están exportando...',
    })
  }

  const handleImport = () => {
    toast({
      title: 'Importación',
      description: 'Funcionalidad de importación próximamente',
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Datos y Respaldo
          </CardTitle>
          <CardDescription>
            Exporta o importa datos del sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Exportar Datos</Label>
              <p className="text-sm text-muted-foreground">
                Descarga una copia de todos los datos del sistema
              </p>
              <Button onClick={handleExport} variant="outline" className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Exportar a JSON
              </Button>
            </div>
            <div className="space-y-2">
              <Label>Importar Datos</Label>
              <p className="text-sm text-muted-foreground">
                Restaura datos desde un archivo de respaldo
              </p>
              <Button onClick={handleImport} variant="outline" className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Importar desde Archivo
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Plantillas de Juntas
          </CardTitle>
          <CardDescription>
            Gestiona plantillas predefinidas para crear juntas rápidamente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Plantillas de juntas (próximamente)</p>
            <p className="text-xs mt-2">
              Crea y guarda plantillas para agilizar la creación de juntas
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuración Avanzada
          </CardTitle>
          <CardDescription>
            Opciones avanzadas del sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Límite de Participantes por Junta</Label>
            <Input type="number" defaultValue="50" />
            <p className="text-xs text-muted-foreground">
              Número máximo de participantes permitidos en una junta
            </p>
          </div>
          <div className="space-y-2">
            <Label>Días de Recordatorio</Label>
            <Input type="number" defaultValue="3" />
            <p className="text-xs text-muted-foreground">
              Días antes de la fecha de pago para enviar recordatorios
            </p>
          </div>
          <div className="space-y-2">
            <Label>Formato de Comprobantes</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="pdf">PDF</option>
              <option value="jpg">JPG</option>
              <option value="png">PNG</option>
            </select>
          </div>
          <Button className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Guardar Configuración
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de Peligro</CardTitle>
          <CardDescription>
            Acciones irreversibles que afectan el sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Eliminar Todos los Datos</Label>
            <p className="text-sm text-muted-foreground">
              Esta acción eliminará permanentemente todos los datos del sistema
            </p>
            <Button variant="destructive" disabled>
              Eliminar Todos los Datos
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

