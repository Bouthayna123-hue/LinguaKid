import { Routes } from '@angular/router';
import { adminGuard, childGuard, parentGuard } from './core/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login-register.component').then((m) => m.LoginRegisterComponent)
  },
  {
    path: 'parent',
    loadComponent: () => import('./features/parent/dashboard.component').then((m) => m.ParentDashboardComponent),
    canActivate: [parentGuard]
  },
  {
    path: 'home',
    loadComponent: () => import('./features/child/home.component').then((m) => m.HomeComponent),
    canActivate: [childGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/child/profile.component').then((m) => m.ProfileComponent),
    canActivate: [childGuard]
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent) },
      { path: 'themes', loadComponent: () => import('./features/admin/themes-management.component').then((m) => m.ThemesManagementComponent) },
      { path: 'path', loadComponent: () => import('./features/admin/path-management.component').then((m) => m.PathManagementComponent) },
      { path: 'questions', loadComponent: () => import('./features/admin/questions-management.component').then((m) => m.QuestionsManagementComponent) }
    ]
  },
  { path: 'quiz/:themeId', loadComponent: () => import('./features/child/quiz-placeholder.component').then((m) => m.QuizPlaceholderComponent), canActivate: [childGuard] },
  { path: 'results', loadComponent: () => import('./features/child/results.component').then((m) => m.ResultsComponent), canActivate: [childGuard] },
  { path: '**', redirectTo: 'login' }
];
