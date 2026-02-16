import { Head, Link, useForm } from '@inertiajs/react';

interface User {
    id: number;
    name: string;
    email: string;
    roles: string[];
}

interface Props {
    user: User;
    roles: string[];
}

interface FormData {
    name: string;
    email: string;
    roles: string[];
}

export default function Edit({ user, roles }: Props) {
    const { data, setData, put, processing, errors } = useForm<FormData>({
        name: user.name,
        email: user.email,
        roles: user.roles,
    });

    const toggleRole = (role: string) => {
        setData('roles',
            data.roles.includes(role)
                ? data.roles.filter((r) => r !== role)
                : [...data.roles, role]
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('usuarios.update', user.id));
    };

    return (
        <>
            <Head title={`Editar: ${user.name}`} />
            <div className="max-w-xl mx-auto p-6">
                <h1 className="text-2xl font-bold mb-6">Editar Usuario</h1>

                <form onSubmit={submit} className="space-y-5">

                    {/* Nombre */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    {/* Roles */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Roles
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {roles.map((role) => {
                                const isSelected = data.roles.includes(role);
                                return (
                                    <button
                                        key={role}
                                        type="button"
                                        onClick={() => toggleRole(role)}
                                        className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${isSelected
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                                            }`}
                                    >
                                        {isSelected ? '✓ ' : ''}{role}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.roles && <p className="text-red-500 text-xs mt-1">{errors.roles}</p>}
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                        >
                            {processing ? 'Guardando...' : 'Guardar cambios'}
                        </button>

                        <Link
                            href={route('usuarios.index')}
                            className="px-5 py-2 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-50"
                        >
                            Cancelar
                        </Link>
                    </div>

                </form>
            </div>
        </>
    );
}