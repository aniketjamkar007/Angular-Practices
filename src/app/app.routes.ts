import { Routes } from '@angular/router';
import { Login } from './features/admin/login/login';
import { routeGuard } from './core/guards/route-guard';

export const routes: Routes = [
    {
        path: '',
        component: Login,
    },
    {
        path:'todo-list',
        canActivate: [routeGuard],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./features/dashboard/todo-list/todo-list')
                    .then(m => m.TodoList),
            },
            {
                path:'add-todo',
                loadComponent: () => 
                    import('./features/dashboard/add-new-todo/add-new-todo')
                    .then(m => m.AddNewTodo),
            }
        ]
    }
];
