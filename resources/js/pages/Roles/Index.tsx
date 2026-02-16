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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import type { BreadcrumbItem } from '@/types'
import AppLayout from '@/layouts/app-layout'
import { Head, useForm, router } from '@inertiajs/react'
import { Pencil, Trash2, UserPlus, Search, Shield } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

type Role = {
    id: number
    name: string
    guard_name: string
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles',
        href: 'roles.index',
    },
]

export default function Index({ roles = [] }: PageProps<{ roles?: Role[] }>) {
    const [openEdit, setOpenEdit] = useState(false)
    const [openDelete, setOpenDelete] = useState(false)
    const [selectedRole, setSelectedRole] = useState<Role | null>(null)
    const [busqueda, setBusqueda] = useState('')

    // Formulario para editar
    const { data: editData, setData: setEditData, put, processing: editProcessing, errors: editErrors, reset: resetEdit } = useForm({
        name: '',
        guard_name: 'web',
    })

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault()

        if (!selectedRole) return

        put(`/roles/${selectedRole.id}`, {
            onSuccess: () => {
                setOpenEdit(false)
                resetEdit()
                setSelectedRole(null)
                toast.success('Rol actualizado exitosamente')
            },
            onError: (errors) => {
                console.log('Errores de validación:', errors)
                toast.error('Error al actualizar el rol')
            }
        })
    }

    const handleDelete = () => {
        if (!selectedRole) return

        router.delete(`/roles/${selectedRole.id}`, {
            onSuccess: () => {
                setOpenDelete(false)
                setSelectedRole(null)
                toast.success('Rol eliminado exitosamente')
            },
            onError: (error) => {
                console.log('Error al eliminar:', error)
                toast.error('Error al eliminar el rol')
            }
        })
    }

    const openEditDialog = (role: Role) => {
        setSelectedRole(role)
        setEditData({
            name: role.name,
            guard_name: role.guard_name,
        })
        setOpenEdit(true)
    }

    const openDeleteDialog = (role: Role) => {
        setSelectedRole(role)
        setOpenDelete(true)
    }

    // Filtrar roles
    const rolesFiltrados = roles.filter((role) =>
        role.name.toLowerCase().includes(busqueda.toLowerCase()) ||
        role.guard_name.toLowerCase().includes(busqueda.toLowerCase())
    )

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Roles" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Roles</h1>
                        <p className="text-muted-foreground mt-1">
                            Gestiona los roles del sistema
                        </p>
                    </div>

                    {/* Botón Crear Rol */}
                    <Button
                        className="bg-primary hover:bg-primary/90 cursor-pointer"
                        onClick={() => router.visit(route('roles.create'))}
                    >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Agregar Rol
                    </Button>
                </div>

                {/* Dialog Editar Rol */}
                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Editar Rol</DialogTitle>
                            <DialogDescription>
                                Modifica los datos del rol.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleEdit} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Nombre</Label>
                                <Input
                                    id="edit-name"
                                    value={editData.name}
                                    onChange={(e) => setEditData('name', e.target.value)}
                                    placeholder="Ingresa el nombre del rol"
                                    className="w-full"
                                    required
                                />
                                {editErrors.name && (
                                    <p className="text-sm text-red-600">{editErrors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-guard_name">Guard Name</Label>
                                <Select
                                    value={editData.guard_name}
                                    onValueChange={(value) => setEditData('guard_name', value)}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Selecciona un guard" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="web">web</SelectItem>
                                        <SelectItem value="api">api</SelectItem>
                                    </SelectContent>
                                </Select>
                                {editErrors.guard_name && (
                                    <p className="text-sm text-red-600">{editErrors.guard_name}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setOpenEdit(false)
                                        resetEdit()
                                        setSelectedRole(null)
                                    }}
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

                {/* AlertDialog Eliminar Rol */}
                <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente el rol{' '}
                                <span className="font-semibold text-foreground">
                                    {selectedRole?.name}
                                </span>{' '}
                                del sistema.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setSelectedRole(null)}>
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
                        placeholder="Buscar por nombre o guard name..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>

                {/* Tabla */}
                <div>
                    <Table className="overflow-hidden rounded-xl border border-border bg-card">
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="text-foreground font-semibold">ID</TableHead>
                                <TableHead className="text-foreground font-semibold">Nombre</TableHead>
                                <TableHead className="text-foreground font-semibold">Permisos</TableHead>
                                <TableHead className="text-foreground font-semibold">Guard Name</TableHead>
                                <TableHead className="text-right text-foreground font-semibold">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {rolesFiltrados.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-32 text-center">
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Shield className="h-8 w-8" />
                                            <p className="text-sm">
                                                {busqueda ? 'No se encontraron roles' : 'No hay roles registrados'}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rolesFiltrados.map((role) => (
                                    <TableRow
                                        key={role.id}
                                        className="transition-colors hover:bg-accent/50 cursor-pointer"
                                    >
                                        <TableCell className="font-medium text-foreground">
                                            {role.id}
                                        </TableCell>
                                        <TableCell className="text-foreground">
                                            {role.name}
                                        </TableCell>
                                        <TableCell className="text-foreground flex flex-wrap gap-1 max-w-xs">
                                            {role.permissions.map((permission) => (
                                                <Badge
                                                    key={permission.id}
                                                    variant="outline"
                                                    className="bg-indigo-100 text-indigo-800 border-indigo-200"
                                                >
                                                    {permission.name}
                                                </Badge>
                                            ))}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className="bg-indigo-100 text-indigo-800 border-indigo-200"
                                            >
                                                {role.guard_name}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        openEditDialog(role)
                                                    }}
                                                    aria-label="Editar rol"
                                                >
                                                    <Pencil className="h-4 w-4 text-green-600 cursor-pointer hover:text-green-900" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        openDeleteDialog(role)
                                                    }}
                                                    aria-label="Eliminar rol"
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500 cursor-pointer hover:text-red-900" />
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
                    Mostrando {rolesFiltrados.length} de {roles.length} roles
                </p>
            </div>
        </AppLayout>
    )
}