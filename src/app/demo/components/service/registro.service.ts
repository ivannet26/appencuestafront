import { Injectable } from '@angular/core';
import { Registro } from '../model/Registro';
import { EstadoRegistro } from '../model/EstadoRegistro';

@Injectable({ providedIn: 'root' })
export class RegistroService {
  private readonly STORAGE_KEY = 'registros';

  async listarRegistros(): Promise<Registro[]> {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  async guardarRegistro(registro: Registro): Promise<void> {
    const registros = await this.listarRegistros();
    const idx = registros.findIndex(r => r.id === registro.id);

    if (idx >= 0) registros[idx] = registro;
    else registros.unshift(registro);

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(registros));
  }

  async contarPendientes(): Promise<number> {
    const registros = await this.listarRegistros();
    return registros.filter(r => r.estado === 'PENDIENTE').length;
  }

  async actualizarEstado(id: string, estado: EstadoRegistro): Promise<void> {
    const registros = await this.listarRegistros();
    const idx = registros.findIndex(r => r.id === id);
    if (idx < 0) return;

    registros[idx] = {
      ...registros[idx],
      estado,
      actualizadoEn: new Date().toISOString()
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(registros));
  }

  async contarBorradores(): Promise<number> {
    const registros = await this.listarRegistros();
    return registros.filter(r => r.estado === 'BORRADOR').length;
  }

  async obtenerPorId(id: string): Promise<Registro | null> {
  const regs = await this.listarRegistros();
  return regs.find(r => r.id === id) ?? null;
}
 
 private readonly LAST_DRAFT_KEY = 'ultimo_borrador_id';

 guardarUltimoBorradorId(id: string) {
  localStorage.setItem(this.LAST_DRAFT_KEY, id);
}

obtenerUltimoBorradorId(): string | null {
  return localStorage.getItem(this.LAST_DRAFT_KEY);
}

limpiarUltimoBorradorId() {
  localStorage.removeItem(this.LAST_DRAFT_KEY);
}
}