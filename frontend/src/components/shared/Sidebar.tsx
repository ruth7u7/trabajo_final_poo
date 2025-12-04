import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  DollarSign,
  FileText,
  ChevronDown,
  Settings,
  BarChart3,
  FolderKanban,
  RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import * as Accordion from '@radix-ui/react-accordion'

interface MenuItem {
  path?: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  children?: MenuItem[]
  requiredRole?: string
  allowedRoles?: string[]
}

const menuItems: MenuItem[] = [
  { 
    path: '/dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard 
  },
  {
    label: 'Gestión',
    icon: FolderKanban,
    children: [
      { path: '/juntas', label: 'Juntas', icon: FileText },
      { path: '/participantes', label: 'Participantes', icon: Users },
      { path: '/rondas', label: 'Rondas', icon: RotateCcw },
    ]
  },
  {
    label: 'Operaciones',
    icon: DollarSign,
    children: [
      { path: '/pagos', label: 'Pagos', icon: DollarSign },
      { path: '/calendario', label: 'Calendario', icon: Calendar },
    ]
  },
  { 
    path: '/reportes', 
    label: 'Reportes', 
    icon: BarChart3
  },
  { 
    path: '/configuracion', 
    label: 'Configuración', 
    icon: Settings,
    requiredRole: 'ADMIN'
  },
]

export default function Sidebar() {
  const location = useLocation()
  const { hasRole } = useAuth()
  const [openItems, setOpenItems] = useState<string[]>(() => {
    // Abrir el grupo que contiene la ruta actual
    const currentPath = location.pathname
    const openGroups: string[] = []
    
    menuItems.forEach((item, index) => {
      if (item.children) {
        const hasActiveChild = item.children.some(child => 
          child.path === currentPath || 
          (child.path && currentPath.startsWith(child.path))
        )
        if (hasActiveChild) {
          openGroups.push(`item-${index}`)
        }
      }
    })
    
    return openGroups
  })

  const isActive = (path?: string) => {
    if (!path) return false
    return location.pathname === path || 
           (path !== '/dashboard' && location.pathname.startsWith(path))
  }

  const isGroupActive = (item: MenuItem) => {
    if (!item.children) return false
    return item.children.some(child => isActive(child.path))
  }

  // Filtrar items según roles
  const canAccessItem = (item: MenuItem): boolean => {
    if (item.requiredRole && !hasRole(item.requiredRole)) {
      return false
    }
    if (item.allowedRoles && item.allowedRoles.length > 0) {
      return item.allowedRoles.some(role => hasRole(role))
    }
    return true
  }

  // Filtrar items visibles
  const visibleItems = menuItems.filter(canAccessItem)

  return (
    <aside className="w-72 border-r bg-gradient-to-b from-card via-card to-card/95 backdrop-blur-sm">
      <div className="sticky top-0 h-screen overflow-y-auto pb-20">
        <div className="p-5 pb-6">
          <div className="mb-8">
            <h2 className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              ROSCA Manager
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Sistema de Gestión</p>
          </div>

          <nav className="space-y-1.5">
            <Accordion.Root
              type="multiple"
              value={openItems}
              onValueChange={setOpenItems}
              className="space-y-1.5"
            >
              {visibleItems.map((item, index) => {
                const Icon = item.icon
                const itemKey = `item-${index}`
                const hasChildren = item.children && item.children.length > 0
                const groupActive = isGroupActive(item)

                if (!hasChildren && item.path) {
                  // Item simple sin hijos
                  const active = isActive(item.path)
                  return (
                    <Link
                      key={itemKey}
                      to={item.path}
                      className={cn(
                        'group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                        'hover:bg-accent/50 hover:shadow-sm',
                        active
                          ? 'bg-primary/10 text-primary shadow-sm border border-primary/20'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Icon className={cn(
                        'h-5 w-5 transition-transform group-hover:scale-110',
                        active && 'text-primary'
                      )} />
                      <span className="flex-1">{item.label}</span>
                    </Link>
                  )
                }

                if (hasChildren) {
                  // Item con hijos (grupo)
                  return (
                    <Accordion.Item
                      key={itemKey}
                      value={itemKey}
                      className="overflow-hidden"
                    >
                      <Accordion.Trigger
                        className={cn(
                          'group w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                          'hover:bg-accent/50 hover:shadow-sm',
                          groupActive
                            ? 'bg-primary/10 text-primary border border-primary/20'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Icon className={cn(
                          'h-5 w-5 transition-transform group-hover:scale-110',
                          groupActive && 'text-primary'
                        )} />
                        <span className="flex-1 text-left">{item.label}</span>
                        <ChevronDown className={cn(
                          'h-4 w-4 transition-transform duration-200',
                          openItems.includes(itemKey) && 'rotate-180'
                        )} />
                      </Accordion.Trigger>
                      <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                        <div className="pt-2 pb-1 pl-4 space-y-1">
                          {item.children?.map((child, childIndex) => {
                            const ChildIcon = child.icon
                            const active = isActive(child.path)
                            
                            if (!child.path) return null
                            
                            return (
                              <Link
                                key={`${itemKey}-child-${childIndex}`}
                                to={child.path}
                                className={cn(
                                  'group flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-all duration-200',
                                  'hover:bg-accent/40 hover:translate-x-1',
                                  active
                                    ? 'bg-primary/10 text-primary font-medium border-l-2 border-primary ml-[-2px]'
                                    : 'text-muted-foreground hover:text-foreground'
                                )}
                              >
                                <ChildIcon className={cn(
                                  'h-4 w-4 transition-transform group-hover:scale-110',
                                  active && 'text-primary'
                                )} />
                                <span>{child.label}</span>
                              </Link>
                            )
                          })}
                        </div>
                      </Accordion.Content>
                    </Accordion.Item>
                  )
                }

                return null
              })}
            </Accordion.Root>
          </nav>
        </div>
      </div>
    </aside>
  )
}
