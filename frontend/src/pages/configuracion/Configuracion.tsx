import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  Globe,
  Search,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'
import apiClient from '@/api/apiClient'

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
  const { usuario } = useAuth()
  const [formData, setFormData] = useState({
    nombre_completo: usuario?.nombre_completo || '',
    email: usuario?.email || '',
    telefono: usuario?.telefono || '',
    username: usuario?.username || '',
  })
  const [passwordData, setPasswordData] = useState({
    password_actual: '',
    password_nueva: '',
    password_confirmar: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    actual: false,
    nueva: false,
    confirmar: false,
  })
  const { toast } = useToast()

  const handleSave = () => {
    toast({
      title: 'Perfil actualizado',
      description: 'Tus datos han sido guardados correctamente',
    })
  }

  const handleChangePassword = () => {
    if (passwordData.password_nueva !== passwordData.password_confirmar) {
      toast({
        title: 'Error',
        description: 'Las contraseñas no coinciden',
        variant: 'destructive',
      })
      return
    }
    if (passwordData.password_nueva.length < 6) {
      toast({
        title: 'Error',
        description: 'La contraseña debe tener al menos 6 caracteres',
        variant: 'destructive',
      })
      return
    }
    toast({
      title: 'Contraseña actualizada',
      description: 'Tu contraseña ha sido cambiada correctamente',
    })
    setPasswordData({ password_actual: '', password_nueva: '', password_confirmar: '' })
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
            <div className="relative">
              <Input
                id="password-actual"
                type={showPasswords.actual ? 'text' : 'password'}
                value={passwordData.password_actual}
                onChange={(e) => setPasswordData({ ...passwordData, password_actual: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasswords({ ...showPasswords, actual: !showPasswords.actual })}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.actual ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password-nueva">Nueva Contraseña</Label>
            <div className="relative">
              <Input
                id="password-nueva"
                type={showPasswords.nueva ? 'text' : 'password'}
                value={passwordData.password_nueva}
                onChange={(e) => setPasswordData({ ...passwordData, password_nueva: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasswords({ ...showPasswords, nueva: !showPasswords.nueva })}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.nueva ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password-confirmar">Confirmar Nueva Contraseña</Label>
            <div className="relative">
              <Input
                id="password-confirmar"
                type={showPasswords.confirmar ? 'text' : 'password'}
                value={passwordData.password_confirmar}
                onChange={(e) => setPasswordData({ ...passwordData, password_confirmar: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasswords({ ...showPasswords, confirmar: !showPasswords.confirmar })}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.confirmar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button onClick={handleChangePassword} variant="outline" className="w-full sm:w-auto">
            <Key className="mr-2 h-4 w-4" />
            Cambiar Contraseña
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Usuarios
function UsuariosTab() {
  const { isAdmin } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [selectedUsuario, setSelectedUsuario] = useState<any>(null)
  const { toast } = useToast()

  // Datos simulados - En producción esto vendría de un servicio
  const usuarios = [
    { id: 1, nombre_completo: 'Johan Paredes', email: 'johan@hotmail.com', username: 'jparedes', activo: true, roles: ['ADMIN'] },
    { id: 2, nombre_completo: 'María García', email: 'maria@example.com', username: 'mgarcia', activo: true, roles: ['SOCIO'] },
    { id: 3, nombre_completo: 'Juan Pérez', email: 'juan@example.com', username: 'jperez', activo: false, roles: ['SOCIO'] },
  ]

  const filteredUsuarios = useMemo(() => {
    return usuarios.filter(usuario =>
      usuario.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usuario.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usuario.username.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm])

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No tienes permisos para acceder a esta sección</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Gestión de Usuarios
              </CardTitle>
              <CardDescription>
                Administra los usuarios del sistema
              </CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <CreateUsuarioDialog onSuccess={() => setIsCreateDialogOpen(false)} />
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar usuarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {filteredUsuarios.length} usuario(s) encontrado(s)
            </div>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsuarios.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No se encontraron usuarios
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsuarios.map((usuario) => (
                      <TableRow key={usuario.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{usuario.nombre_completo}</div>
                            <div className="text-sm text-muted-foreground">@{usuario.username}</div>
                          </div>
                        </TableCell>
                        <TableCell>{usuario.email}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {usuario.roles.map((rol: string) => (
                              <Badge key={rol} variant="outline">
                                {rol}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          {usuario.activo ? (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Activo
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-900/30">
                              <XCircle className="h-3 w-3 mr-1" />
                              Inactivo
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedUsuario(usuario)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedUsuario && (
        <Dialog open={!!selectedUsuario} onOpenChange={() => setSelectedUsuario(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Usuario</DialogTitle>
              <DialogDescription>
                Modifica la información del usuario
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nombre Completo</Label>
                <Input defaultValue={selectedUsuario.nombre_completo} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" defaultValue={selectedUsuario.email} />
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select defaultValue={selectedUsuario.activo ? 'activo' : 'inactivo'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activo">Activo</SelectItem>
                    <SelectItem value="inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedUsuario(null)}>
                Cancelar
              </Button>
              <Button onClick={() => {
                toast({ title: 'Usuario actualizado', description: 'Los cambios se han guardado correctamente' })
                setSelectedUsuario(null)
              }}>
                Guardar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

function CreateUsuarioDialog({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    nombre_completo: '',
    email: '',
    username: '',
    password: '',
    dni: '',
  })
  const { toast } = useToast()

  const handleCreate = () => {
    if (!formData.nombre_completo || !formData.email || !formData.username || !formData.password) {
      toast({
        title: 'Campos incompletos',
        description: 'Por favor completa todos los campos requeridos',
        variant: 'destructive',
      })
      return
    }
    toast({
      title: 'Usuario creado',
      description: 'El usuario ha sido creado correctamente',
    })
    onSuccess()
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Nuevo Usuario</DialogTitle>
        <DialogDescription>
          Crea un nuevo usuario en el sistema
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre Completo *</Label>
          <Input
            id="nombre"
            value={formData.nombre_completo}
            onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Nombre de Usuario *</Label>
          <Input
            id="username"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dni">DNI</Label>
          <Input
            id="dni"
            value={formData.dni}
            onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Contraseña *</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onSuccess}>
          Cancelar
        </Button>
        <Button onClick={handleCreate}>
          Crear Usuario
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

// Pestaña: Roles
function RolesTab() {
  const { isAdmin } = useAuth()
  const { toast } = useToast()
  const [selectedUsuario, setSelectedUsuario] = useState<any>(null)

  const roles = [
    { id: 1, nombre_rol: 'ADMIN', descripcion: 'Administrador del sistema con acceso completo' },
    { id: 2, nombre_rol: 'SOCIO', descripcion: 'Socio o participante regular de las juntas' },
  ]

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No tienes permisos para acceder a esta sección</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Roles del Sistema
          </CardTitle>
          <CardDescription>
            Administra los roles y permisos del sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {roles.map((rol) => (
              <Card key={rol.id} className={cn(
                "border-l-4",
                rol.nombre_rol === 'ADMIN' ? "border-l-blue-500" : "border-l-green-500"
              )}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>{rol.nombre_rol}</span>
                    <Badge variant="outline">{rol.nombre_rol}</Badge>
                  </CardTitle>
                  <CardDescription>
                    {rol.descripcion}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    {rol.nombre_rol === 'ADMIN' ? (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Crear, editar, eliminar juntas</li>
                        <li>Gestionar usuarios y roles</li>
                        <li>Generar rondas</li>
                        <li>Acceso completo al sistema</li>
                      </ul>
                    ) : (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Ver juntas propias</li>
                        <li>Registrar pagos</li>
                        <li>Ver reportes propios</li>
                        <li>Gestionar perfil personal</li>
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="pt-4 border-t">
            <Button variant="outline" onClick={() => setSelectedUsuario({})}>
              <Shield className="mr-2 h-4 w-4" />
              Gestionar Asignación de Roles
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedUsuario && (
        <Card>
          <CardHeader>
            <CardTitle>Asignar Rol a Usuario</CardTitle>
            <CardDescription>
              Selecciona un usuario y asigna roles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Usuario</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un usuario" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Johan Paredes</SelectItem>
                  <SelectItem value="2">María García</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((rol) => (
                    <SelectItem key={rol.id} value={rol.id.toString()}>
                      {rol.nombre_rol}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => {
              toast({ title: 'Rol asignado', description: 'El rol ha sido asignado correctamente' })
              setSelectedUsuario(null)
            }}>
              Asignar Rol
            </Button>
          </CardContent>
        </Card>
      )}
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
  const [preferencias, setPreferencias] = useState({
    idioma: 'es',
    formato_fecha: 'dd/mm/yyyy',
    zona_horaria: 'America/Lima',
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
            <Switch
              checked={notificaciones.email}
              onCheckedChange={(checked) => setNotificaciones({ ...notificaciones, email: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones Push</Label>
              <p className="text-sm text-muted-foreground">
                Recibe notificaciones en tiempo real
              </p>
            </div>
            <Switch
              checked={notificaciones.push}
              onCheckedChange={(checked) => setNotificaciones({ ...notificaciones, push: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Recordatorios de Pagos</Label>
              <p className="text-sm text-muted-foreground">
                Recibe recordatorios antes de fechas de pago
              </p>
            </div>
            <Switch
              checked={notificaciones.recordatorios}
              onCheckedChange={(checked) => setNotificaciones({ ...notificaciones, recordatorios: checked })}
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
            <Select value={preferencias.idioma} onValueChange={(value) => setPreferencias({ ...preferencias, idioma: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Formato de Fecha</Label>
            <Select value={preferencias.formato_fecha} onValueChange={(value) => setPreferencias({ ...preferencias, formato_fecha: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Zona Horaria</Label>
            <Select value={preferencias.zona_horaria} onValueChange={(value) => setPreferencias({ ...preferencias, zona_horaria: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="America/Lima">Lima, Perú (GMT-5)</SelectItem>
                <SelectItem value="America/New_York">New York (GMT-5)</SelectItem>
                <SelectItem value="UTC">UTC</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSavePreferences} className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Guardar Configuración
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Pestaña: Sistema
function SistemaTab() {
  const { isAdmin } = useAuth()
  const { toast } = useToast()
  const [config, setConfig] = useState({
    limite_participantes: 50,
    dias_recordatorio: 3,
    formato_comprobantes: 'pdf',
  })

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

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No tienes permisos para acceder a esta sección</p>
        </CardContent>
      </Card>
    )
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
            <Input
              type="number"
              value={config.limite_participantes}
              onChange={(e) => setConfig({ ...config, limite_participantes: parseInt(e.target.value) || 0 })}
            />
            <p className="text-xs text-muted-foreground">
              Número máximo de participantes permitidos en una junta
            </p>
          </div>
          <div className="space-y-2">
            <Label>Días de Recordatorio</Label>
            <Input
              type="number"
              value={config.dias_recordatorio}
              onChange={(e) => setConfig({ ...config, dias_recordatorio: parseInt(e.target.value) || 0 })}
            />
            <p className="text-xs text-muted-foreground">
              Días antes de la fecha de pago para enviar recordatorios
            </p>
          </div>
          <div className="space-y-2">
            <Label>Formato de Comprobantes</Label>
            <Select
              value={config.formato_comprobantes}
              onValueChange={(value) => setConfig({ ...config, formato_comprobantes: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="jpg">JPG</SelectItem>
                <SelectItem value="png">PNG</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => toast({ title: 'Configuración guardada', description: 'Los cambios se han aplicado correctamente' })} className="w-full sm:w-auto">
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
