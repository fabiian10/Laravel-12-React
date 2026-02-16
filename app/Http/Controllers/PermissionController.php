<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionController extends Controller
{
    public function index()
    {
        $permissions = Permission::with('roles')->get()->map(fn($permission) => [
            'id' => $permission->id,
            'name' => $permission->name,
            'roles' => $permission->roles->pluck('name'),
            'created_at' => $permission->created_at->format('d/m/Y'),
        ]);

        return Inertia::render('Permissions/Index', [
            'permissions' => $permissions,
            'roles' => Role::orderBy('name')->pluck('name'),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:permissions,name',
            'roles' => 'nullable|array',
            'roles.*' => 'exists:roles,name',
        ]);

        $permission = Permission::create(['name' => $request->name]);
        $permission->syncRoles($request->roles ?? []);

        return back()->with('success', 'Permiso creado correctamente.');
    }

    public function update(Request $request, Permission $permission)
    {
        $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('permissions', 'name')->ignore($permission->id),
            ],
            'roles' => 'nullable|array',
            'roles.*' => 'exists:roles,name',
        ]);

        $permission->update(['name' => $request->name]);
        $permission->syncRoles($request->roles ?? []);

        return back()->with('success', 'Permiso actualizado correctamente.');
    }

    public function destroy(Permission $permission)
    {
        $permission->delete();

        return back()->with('success', 'Permiso eliminado correctamente.');
    }
}