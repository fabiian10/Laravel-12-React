import { Head, Link, useForm } from '@inertiajs/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import type { BreadcrumbItem } from '@/types'
import AppLayout from '@/layouts/app-layout'
import { toast } from 'sonner'

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles',
        href: route('roles.index'),
    },
    {
        title: 'Crear Rol',
        href: route('roles.create'),
    },
]

type Permission = {
    id: number
    name: string
}

export default function Create({ permissions = [] }: { permissions: string[] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        permissions: [] as string[], // Array de strings en lugar de números
        guard_name: 'web',
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        post(route('roles.store'), {
            onSuccess: () => {
                reset()
                toast.success('Rol creado exitosamente')
            },
            onError: () => {
                toast.error('Error al crear el rol')
            }
        })
    }

    const handlePermissionToggle = (permissionName: string) => {
        const currentPermissions = [...data.permissions]
        const index = currentPermissions.indexOf(permissionName)

        if (index > -1) {
            currentPermissions.splice(index, 1)
        } else {
            currentPermissions.push(permissionName)
        }

        setData('permissions', currentPermissions)
    }

    return (
        <>
            <Head title="Nuevo Rol" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div className="mb-4">
                    <Link href={route('roles.index')}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Volver
                        </Button>
                    </Link>
                </div>

                <div className="max-w-3xl mx-auto w-full">
                    <Card className="p-6">
                        <h1 className="text-2xl font-bold mb-6">Nuevo Rol</h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nombre del Rol</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Ej: Administrador, Editor, Visor"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="guard_name">Guard Name</Label>
                                <Select
                                    value={data.guard_name}
                                    onValueChange={(value) => setData('guard_name', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona un guard" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="web">web</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.guard_name && (
                                    <p className="text-sm text-red-600">{errors.guard_name}</p>
                                )}
                            </div>

                            <div className="space-y-3">
                                <Label>Permisos</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    {permissions.map(permission => (
                                        <label key={permission.id} className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                value={permission.name}
                                                onChange={(e) => handlePermissionToggle(permission.name)}
                                            />
                                            {permission.name}
                                        </label>
                                    ))}
                                    {errors.permissions && (
                                        <p className="text-sm text-red-600">{errors.permissions}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <Link href={route('roles.index')}>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={processing}
                                    >
                                        Cancelar
                                    </Button>
                                </Link>
                                <Button
                                    type="submit"
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                    disabled={processing}
                                >
                                    {processing ? 'Guardando...' : 'Guardar'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </>
    )
}

Create.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>
        {page}
    </AppLayout>
)