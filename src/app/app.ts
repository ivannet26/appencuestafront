import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OrquestadorSincronizacionService } from './demo/components/service/orquestador-sincronizacion.service';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,ToastModule ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private _ = inject(OrquestadorSincronizacionService);
}