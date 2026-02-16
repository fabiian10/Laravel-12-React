import { PageProps } from '@/types'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { BreadcrumbItem } from '@/types'
import AppLayout from '@/layouts/app-layout'
import { Head, useForm, router } from '@inertiajs/react'
import { Pencil, Trash2, ShieldPlus, Search, ShieldOff } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

// ── Tipos ──────────────────────────────────────────────────────────────────────

type Permission = {
    id: number
    name: string
    roles: string[]
    created_at: string
}

interface IndexProps {
    permissions: Permission[]
    roles: string[]
}

// ── Colores por rol (igual que en usuarios) ────────────────────────────────────

const roleColors: Record<string, string> = {
    admin: 'bg-red-100 text-red-700 border-red-200',
    editor: 'bg-blue-100 text-blue-700 border-blue-200',
    viewer: 'bg-gray-100 text-gray-600 border-gray-200',
    Administrador: 'bg-red-100 text-red-700 border-red-200',
    moderador: 'bg-yellow-100 text-yellow-700 border-yellow-200',
}

const RoleBadge = ({ role }: { role: string }) => {
    const color = roleColors[role] ?? 'bg-purple-100 text-purple-700 border-purple-200'
    return (
        <Badge variant="outline" className={color}>
            {role}
        </Badge>
    )
}

// ── Breadcrumbs ────────────────────────────────────────────────────────────────

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Permisos',
        href: '/permisos',
    },
]

// ── Selector de roles reutilizable ─────────────────────────────────────────────

const RoleSelector = ({
    allRoles,
    selectedRoles,
    onToggle,
}: {
    allRoles: string[]
    selectedRoles: string[]
    onToggle: (role: string) => void
}) => (
    <div className="space-y-2">
        <Label>Asignar a roles</Label>
        {allRoles.length === 0 ? (
            <p className="text-xs text-muted-foreground">
                No hay roles disponibles.
            </p>
        ) : (
            <div className="flex flex-wrap gap-2">
                {allRoles.map((role) => {
                    const isSelected = selectedRoles.includes(role)
                    return (
                        <button
                            key={role}
                            type="button"
                            onClick={() => onToggle(role)}
                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${isSelected
                                ? 'bg-primary text-white border-primary'
                                : 'bg-background text-muted-foreground border-border hover:border-primary hover:text-primary'
                                }`}
                        >
                            {isSelected ? '✓ ' : ''}{role}
                        </button>
                    )
                })}
            </div>
        )}
    </div>
)

// ── Componente principal ───────────────────────────────────────────────────────

export default function Index({ permissions = [], roles = [] }: PageProps<IndexProps>) {
    const [openCreate, setOpenCreate] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [openDelete, setOpenDelete] = useState(false)
    const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null)
    const [busqueda, setBusqueda] = useState('')

    // ── Formulario Crear ──────────────────────────────────────────────────────

    const {
        data: createData,
        setData: setCreateData,
        post,
        processing: createProcessing,
        errors: createErrors,
        reset: resetCreate,
    } = useForm({
        name: '',
        roles: [] as string[],
    })

    // ── Formulario Editar ─────────────────────────────────────────────────────

    const {
        data: editData,
        setData: setEditData,
        put,
        processing: editProcessing,
        errors: editErrors,
        reset: resetEdit,
    } = useForm({
        name: '',
        roles: [] as string[],
    })

    // ── Toggle roles ──────────────────────────────────────────────────────────

    const toggleCreateRole = (role: string) =>
        setCreateData('roles',
            createData.roles.includes(role)
                ? createData.roles.filter((r) => r !== role)
                : [...createData.roles, role]
        )

    const toggleEditRole = (role: string) =>
        setEditData('roles',
            editData.roles.includes(role)
                ? editData.roles.filter((r) => r !== role)
                : [...editData.roles, role]
        )

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault()
        post('/permisos', {
            onSuccess: () => {
                setOpenCreate(false)
                resetCreate()
                toast.success('Permiso creado exitosamente')
            },
            onError: () => toast.error('Error al crear el permiso'),
        })
    }

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedPermission) return
        put(`/permisos/${selectedPermission.id}`, {
            onSuccess: () => {
                setOpenEdit(false)
                resetEdit()
                setSelectedPermission(null)
                toast.success('Permiso actualizado exitosamente')
            },
            onError: () => toast.error('Error al actualizar el permiso'),
        })
    }

    const handleDelete = () => {
        if (!selectedPermission) return
        router.delete(`/permisos/${selectedPermission.id}`, {
            onSuccess: () => {
                setOpenDelete(false)
                setSelectedPermission(null)
                toast.success('Permiso eliminado exitosamente')
            },
            onError: () => toast.error('Error al eliminar el permiso'),
        })
    }

    const openEditDialog = (permission: Permission) => {
        setSelectedPermission(permission)
        setEditData({
            name: permission.name,
            roles: permission.roles,
        })
        setOpenEdit(true)
    }

    const openDeleteDialog = (permission: Permission) => {
        setSelectedPermission(permission)
        setOpenDelete(true)
    }

    // ── Filtro ────────────────────────────────────────────────────────────────

    const permisosFiltrados = permissions.filter((p) =>
        p.name.toLowerCase().includes(busqueda.toLowerCase()) ||
        p.roles.some((r) => r.toLowerCase().includes(busqueda.toLowerCase()))
    )

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permisos" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Permisos</h1>
                        <p className="text-muted-foreground mt-1">
                            Gestiona los permisos del sistema
                        </p>
                    </div>

                    {/* Dialog Crear */}
                    <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary hover:bg-primary/90">
                                <ShieldPlus className="w-4 h-4 mr-2" />
                                Agregar Permiso
                            </Button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Nuevo Permiso</DialogTitle>
                                <DialogDescription>
                                    Define el nombre del permiso y asígnalo a los roles que lo necesiten.
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={handleCreate} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="create-name">Nombre del permiso</Label>
                                    <Input
                                        id="create-name"
                                        value={createData.name}
                                        onChange={(e) => setCreateData('name', e.target.value)}
                                        placeholder="ej: ver-reportes, editar-usuarios"
                                        required
                                    />
                                    {createErrors.name && (
                                        <p className="text-sm text-red-600">{createErrors.name}</p>
                                    )}
                                </div>

                                <RoleSelector
                                    allRoles={roles}
                                    selectedRoles={createData.roles}
                                    onToggle={toggleCreateRole}
                                />

                                <div className="flex justify-end gap-2 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => { setOpenCreate(false); resetCreate() }}
                                        disabled={createProcessing}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-primary hover:bg-primary/90"
                                        disabled={createProcessing}
                                    >
                                        {createProcessing ? 'Guardando...' : 'Guardar'}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Dialog Editar */}
                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Editar Permiso</DialogTitle>
                            <DialogDescription>
                                Modifica el nombre o los roles asignados a este permiso.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleEdit} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Nombre del permiso</Label>
                                <Input
                                    id="edit-name"
                                    value={editData.name}
                                    onChange={(e) => setEditData('name', e.target.value)}
                                    placeholder="ej: ver-reportes, editar-usuarios"
                                    required
                                />
                                {editErrors.name && (
                                    <p className="text-sm text-red-600">{editErrors.name}</p>
                                )}
                            </div>

                            <RoleSelector
                                allRoles={roles}
                                selectedRoles={editData.roles}
                                onToggle={toggleEditRole}
                            />

                            <div className="flex justify-end gap-2 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => { setOpenEdit(false); resetEdit(); setSelectedPermission(null) }}
                                    disabled={editProcessing}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-primary hover:bg-primary/90"
                                    disabled={editProcessing}
                                >
                                    {editProcessing ? 'Actualizando...' : 'Actualizar'}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* AlertDialog Eliminar */}
                <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente el permiso{' '}
                                <span className="font-semibold text-foreground">
                                    {selectedPermission?.name}
                                </span>{' '}
                                y se quitará de todos los roles asignados.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setSelectedPermission(null)}>
                                Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                Eliminar
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* Búsqueda */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre de permiso o rol..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>

                {/* Tabla */}
                <div className="overflow-hidden rounded-xl border border-border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="text-foreground font-semibold">ID</TableHead>
                                <TableHead className="text-foreground font-semibold">Nombre</TableHead>
                                <TableHead className="text-foreground font-semibold">Roles asignados</TableHead>
                                <TableHead className="text-foreground font-semibold">Creado</TableHead>
                                <TableHead className="text-right text-foreground font-semibold">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {permisosFiltrados.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-32 text-center">
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <ShieldOff className="h-8 w-8" />
                                            <p className="text-sm">
                                                {busqueda ? 'No se encontraron permisos' : 'No hay permisos registrados'}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                permisosFiltrados.map((permission) => (
                                    <TableRow
                                        key={permission.id}
                                        className="transition-colors hover:bg-accent/50"
                                    >
                                        <TableCell className="font-medium text-foreground">
                                            {permission.id}
                                        </TableCell>
                                        <TableCell className="text-foreground font-mono text-sm">
                                            {permission.name}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-1 flex-wrap">
                                                {permission.roles.length > 0
                                                    ? permission.roles.map((role) => (
                                                        <RoleBadge key={role} role={role} />
                                                    ))
                                                    : <span className="text-xs text-muted-foreground">Sin roles</span>
                                                }
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {permission.created_at}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                    onClick={() => openEditDialog(permission)}
                                                    aria-label="Editar permiso"
                                                >
                                                    <Pencil className="h-4 w-4 cursor-pointer text-green-600" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                    onClick={() => openDeleteDialog(permission)}
                                                    aria-label="Eliminar permiso"
                                                >
                                                    <Trash2 className="h-4 w-4 cursor-pointer text-red-900" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Contador */}
                <p className="text-xs text-muted-foreground">
                    Mostrando {permisosFiltrados.length} de {permissions.length} permisos
                </p>

            </div>
        </AppLayout>
    )
}