<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProductController;
use app\Http\Controllers\TestController;
use App\Models\User;
use Illuminate\Support\Facades\Route;


Route::inertia('/', 'welcome')->name('home');

Route::resource('home', HomeController::class);
Route::resource('users', UserController::class);
Route::resource('products', ProductController::class);

Route::middleware(['auth', 'verified'])->group(function () {

    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__ . '/settings.php';
