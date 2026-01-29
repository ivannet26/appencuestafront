import { Routes } from '@angular/router';
import { EncuestaComponent } from './demo/components/encuesta/pages/encuesta/encuesta';

export const routes: Routes = [
    { path: 'encuesta', component: EncuestaComponent },
    { path: '', redirectTo: 'encuesta', pathMatch: 'full' },
];
