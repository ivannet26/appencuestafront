import { Routes } from '@angular/router';
import { EncuestaComponent } from './demo/components/encuesta/pages/encuesta/encuesta';
import { RegistrosComponent } from './demo/components/encuesta/pages/registros/registros.component';
import { BorradoresComponent } from './demo/components/encuesta/pages/borradores/borradores.component';
import { PendientesComponent } from './demo/components/encuesta/pages/pendientes/pendientes.component';
import { EnviadosComponent } from './demo/components/encuesta/pages/enviados/enviados.component';

export const routes: Routes = [
    { path: '', redirectTo: 'registros', pathMatch: 'full' },
    { path: 'registros', component: RegistrosComponent },
    { path: 'registros/borradores', component: BorradoresComponent },
    { path: 'registros/pendientes', component: PendientesComponent },
    { path: 'registros/enviados', component: EnviadosComponent },
    { path: 'encuesta', component: EncuestaComponent },
    { path: 'encuesta/:id', component: EncuestaComponent },
    { path: '**', redirectTo: 'registros' },
    
];
