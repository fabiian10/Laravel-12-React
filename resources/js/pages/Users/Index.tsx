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
import { Pencil, Trash2, UserPlus, Search, Users } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

// ── Tipos ──────────────────────────────────────────────────────────────────────

type User = {
    id: number
    name: string
    email: string
    roles: string[]          // ← AGREGADO
    department?: {
        nombre: string
    }
}

// ── Colores por rol ────────────────────────────────────────────────────────────

const roleColors: Record<string, string> = {
    admin: 'bg-red-100 text-red-700 border-red-200',
    editor: 'bg-blue-100 text-blue-700 border-blue-200',
    viewer: 'bg-gray-100 text-gray-600 border-gray-200',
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
        title: 'Usuarios',
        href: 'usuarios/index',
    },
]

// ── Componente principal ───────────────────────────────────────────────────────

interface IndexProps {
    users: User[]
    roles: string[]          // ← AGREGADO: todos los roles disponibles
}

export default function Index({ users = [], roles = [] }: PageProps<IndexProps>) {
    const [openCreate, setOpenCreate] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [openDelete, setOpenDelete] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [busqueda, setBusqueda] = useState('')

    // ── Formulario Crear ─────────────────────────────────────────────────────

    const {
        data: createData,
        setData: setCreateData,
        post,
        processing: createProcessing,
        errors: createErrors,
        reset: resetCreate,
    } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [] as string[],   // ← AGREGADO
    })

    // ── Formulario Editar ────────────────────────────────────────────────────

    const {
        data: editData,
        setData: setEditData,
        put,
        processing: editProcessing,
        errors: editErrors,
        reset: resetEdit,
    } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [] as string[],   // ← AGREGADO
    })

    // ── Toggle de rol (marca/desmarca) ───────────────────────────────────────

    const toggleCreateRole = (role: string) => {
        setCreateData('roles',
            createData.roles.includes(role)
                ? createData.roles.filter((r) => r !== role)
                : [...createData.roles, role]
        )
    }

    const toggleEditRole = (role: string) => {
        setEditData('roles',
            editData.roles.includes(role)
                ? editData.roles.filter((r) => r !== role)
                : [...editData.roles, role]
        )
    }

    // ── Handlers ─────────────────────────────────────────────────────────────

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault()
        post('/usuarios', {
            onSuccess: () => {
                setOpenCreate(false)
                resetCreate()
                toast.success('Usuario creado exitosamente')
            },
            onError: () => toast.error('Error al crear el usuario'),
        })
    }

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedUser) return
        put(`/usuarios/${selectedUser.id}`, {
            onSuccess: () => {
                setOpenEdit(false)
                resetEdit()
                setSelectedUser(null)
                toast.success('Usuario actualizado exitosamente')
            },
            onError: () => toast.error('Error al actualizar el usuario'),
        })
    }

    const handleDelete = () => {
        if (!selectedUser) return
        router.delete(`/usuarios/${selectedUser.id}`, {
            onSuccess: () => {
                setOpenDelete(false)
                setSelectedUser(null)
                toast.success('Usuario eliminado exitosamente')
            },
            onError: () => toast.error('Error al eliminar el usuario'),
        })
    }

    const openEditDialog = (user: User) => {
        setSelectedUser(user)
        setEditData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            roles: user.roles,   // ← AGREGADO: precarga los roles actuales
        })
        setOpenEdit(true)
    }

    const openDeleteDialog = (user: User) => {
        setSelectedUser(user)
        setOpenDelete(true)
    }

    // ── Filtro de búsqueda ────────────────────────────────────────────────────

    const usuariosFiltrados = users.filter((user) =>
        user.name.toLowerCase().includes(busqueda.toLowerCase()) ||
        user.email.toLowerCase().includes(busqueda.toLowerCase()) ||
        (user.department?.nombre || '').toLowerCase().includes(busqueda.toLowerCase())
    )

    // ── Subcomponente: selector de roles reutilizable ─────────────────────────

    const RoleSelector = ({
        selectedRoles,
        onToggle,
    }: {
        selectedRoles: string[]
        onToggle: (role: string) => void
    }) => (
        <div className="space-y-2">
            <Label>Roles</Label>
            {roles.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                    No hay roles disponibles. Crea roles primero.
                </p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {roles.map((role) => {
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

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Usuarios" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Usuarios</h1>
                        <p className="text-muted-foreground mt-1">
                            Gestiona los usuarios del sistema
                        </p>
                    </div>

                    {/* Dialog Crear Usuario */}
                    <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary hover:bg-primary/90">
                                <UserPlus className="w-4 h-4 mr-2" />
                                Agregar Usuario
                            </Button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Nuevo Usuario</DialogTitle>
                                <DialogDescription>
                                    Completa los datos para crear un nuevo usuario
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={handleCreate} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="create-name">Nombre</Label>
                                    <Input
                                        id="create-name"
                                        value={createData.name}
                                        onChange={(e) => setCreateData('name', e.target.value)}
                                        placeholder="Ingresa el nombre"
                                        required
                                    />
                                    {createErrors.name && (
                                        <p className="text-sm text-red-600">{createErrors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="create-email">Email</Label>
                                    <Input
                                        id="create-email"
                                        type="email"
                                        value={createData.email}
                                        onChange={(e) => setCreateData('email', e.target.value)}
                                        placeholder="correo@ejemplo.com"
                                        required
                                    />
                                    {createErrors.email && (
                                        <p className="text-sm text-red-600">{createErrors.email}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="create-password">Contraseña</Label>
                                    <Input
                                        id="create-password"
                                        type="password"
                                        value={createData.password}
                                        onChange={(e) => setCreateData('password', e.target.value)}
                                        placeholder="••••••••"
                                        required
                                    />
                                    {createErrors.password && (
                                        <p className="text-sm text-red-600">{createErrors.password}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="create-password_confirmation">Confirmar Contraseña</Label>
                                    <Input
                                        id="create-password_confirmation"
                                        type="password"
                                        value={createData.password_confirmation}
                                        onChange={(e) => setCreateData('password_confirmation', e.target.value)}
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>

                                {/* ── ROLES ── */}
                                <RoleSelector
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

                {/* Dialog Editar Usuario */}
                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Editar Usuario</DialogTitle>
                            <DialogDescription>
                                Modifica los datos del usuario. Deja las contraseñas en blanco si no deseas cambiarlas.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleEdit} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Nombre</Label>
                                <Input
                                    id="edit-name"
                                    value={editData.name}
                                    onChange={(e) => setEditData('name', e.target.value)}
                                    placeholder="Ingresa el nombre"
                                    required
                                />
                                {editErrors.name && (
                                    <p className="text-sm text-red-600">{editErrors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-email">Email</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={editData.email}
                                    onChange={(e) => setEditData('email', e.target.value)}
                                    placeholder="correo@ejemplo.com"
                                    required
                                />
                                {editErrors.email && (
                                    <p className="text-sm text-red-600">{editErrors.email}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-password">Nueva Contraseña (opcional)</Label>
                                <Input
                                    id="edit-password"
                                    type="password"
                                    value={editData.password}
                                    onChange={(e) => setEditData('password', e.target.value)}
                                    placeholder="••••••••"
                                />
                                {editErrors.password && (
                                    <p className="text-sm text-red-600">{editErrors.password}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-password_confirmation">Confirmar Nueva Contraseña</Label>
                                <Input
                                    id="edit-password_confirmation"
                                    type="password"
                                    value={editData.password_confirmation}
                                    onChange={(e) => setEditData('password_confirmation', e.target.value)}
                                    placeholder="••••••••"
                                />
                            </div>

                            {/* ── ROLES ── */}
                            <RoleSelector
                                selectedRoles={editData.roles}
                                onToggle={toggleEditRole}
                            />

                            <div className="flex justify-end gap-2 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => { setOpenEdit(false); resetEdit(); setSelectedUser(null) }}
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
                                Esta acción no se puede deshacer. Se eliminará permanentemente el usuario{' '}
                                <span className="font-semibold text-foreground">
                                    {selectedUser?.name}
                                </span>{' '}
                                del sistema.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setSelectedUser(null)}>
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
                        placeholder="Buscar por nombre, email o departamento..."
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
                                <TableHead className="text-foreground font-semibold">Email</TableHead>
                                <TableHead className="text-foreground font-semibold">Roles</TableHead>
                                <TableHead className="text-foreground font-semibold">Departamento</TableHead>
                                <TableHead className="text-right text-foreground font-semibold">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {usuariosFiltrados.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-32 text-center">
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Users className="h-8 w-8" />
                                            <p className="text-sm">
                                                {busqueda ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                usuariosFiltrados.map((user) => (
                                    <TableRow
                                        key={user.id}
                                        className="cursor-pointer transition-colors hover:bg-accent/50"
                                    >
                                        <TableCell className="font-medium text-foreground">
                                            {user.id}
                                        </TableCell>
                                        <TableCell className="text-foreground">
                                            {user.name}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {user.email}
                                        </TableCell>

                                        {/* ── ROLES ── */}
                                        <TableCell>
                                            <div className="flex gap-1 flex-wrap">
                                                {user.roles.length > 0
                                                    ? user.roles.map((role) => (
                                                        <RoleBadge key={role} role={role} />
                                                    ))
                                                    : <span className="text-xs text-muted-foreground">Sin rol</span>
                                                }
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            {user.department ? (
                                                <Badge
                                                    variant="outline"
                                                    className="bg-primary text-primary border-primary"
                                                >
                                                    {user.department.nombre}
                                                </Badge>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    Sin departamento
                                                </span>
                                            )}
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                    onClick={(e) => { e.stopPropagation(); openEditDialog(user) }}
                                                    aria-label="Editar usuario"
                                                >
                                                    <Pencil className="h-4 w-4 cursor-pointer text-green-600" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                    onClick={(e) => { e.stopPropagation(); openDeleteDialog(user) }}
                                                    aria-label="Eliminar usuario"
                                                >
                                                    <Trash2 className="h-4 w-4 cursor-pointer text-red-600" />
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
                    Mostrando {usuariosFiltrados.length} de {users.length} usuarios
                </p>

            </div>
        </AppLayout>
    )
}