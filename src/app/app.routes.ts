import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/signal-form/signal-form').then(c => c.SignalForm),
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: 'full'
    }
];
