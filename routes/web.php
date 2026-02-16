<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\PermissionController;
use Spatie\Permission\Models\Role;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('dashboard', function () {
    return Inertia::render('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('usuarios', UserController::class)->parameters([
        'usuarios' => 'user'  // ← el parámetro se llamará {user} aunque la ruta sea /usuarios
    ]);
    Route::resource('roles', RoleController::class)->names('roles');
    Route::resource('permisos', PermissionController::class)
        ->parameters(['permisos' => 'permission'])  // ← evita el problema del model binding en español
        ->only(['index', 'store', 'update', 'destroy']);
});

require __DIR__ . '/settings.php';
