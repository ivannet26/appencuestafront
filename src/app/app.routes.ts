import { Routes } from '@angular/router';
import { EncuestaComponent } from './demo/components/encuesta/pages/encuesta/encuesta';
import { RegistrosComponent } from './demo/components/encuesta/pages/registros/registros.component';

export const routes: Routes = [
    { path: '', redirectTo: 'registros', pathMatch: 'full' },
    { path: 'encuesta', component: EncuestaComponent },
    { path: 'encuesta/:id', component: EncuestaComponent },
    { path: 'registros', component: RegistrosComponent  },
];
