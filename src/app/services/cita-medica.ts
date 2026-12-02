import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CitaMedica } from '../models/cita-medica';
import { ConsultaCitaMedica } from '../models/consulta-cita-medica';
import { ReporteCitaMedica } from '../models/reporte-cita-medica';

export interface UsuarioCita {
  idUsuario: number;
  nombres?: string;
  apellidos?: string;
  nombreCompleto?: string;
}

export interface CatalogoCita {
  idDataCatalogo: number;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class CitaMedicaService {

  private http = inject(HttpClient);

  private baseUrl =
    'https://upc-examen-grupo-01-backend.onrender.com/api';

  private apiUrl = `${this.baseUrl}/citaMedica`;
  private utilUrl = `${this.baseUrl}/util`;

  registrar(cita: CitaMedica): Observable<CitaMedica> {
    return this.http.post<CitaMedica>(this.apiUrl, cita);
  }

  listar(): Observable<CitaMedica[]> {
    return this.http.get<CitaMedica[]>(this.apiUrl);
  }

  listarDoctores(): Observable<UsuarioCita[]> {
    return this.http.get<UsuarioCita[]>(
      `${this.utilUrl}/listaDoctores`
    );
  }

  listarPacientes(): Observable<UsuarioCita[]> {
    return this.http.get<UsuarioCita[]>(
      `${this.utilUrl}/listaPacientes`
    );
  }

  listarTiposCita(): Observable<CatalogoCita[]> {
    return this.http.get<CatalogoCita[]>(
      `${this.utilUrl}/listaTipoDeCita`
    );
  }

  listarEstadosCita(): Observable<CatalogoCita[]> {
    return this.http.get<CatalogoCita[]>(
      `${this.utilUrl}/listaEstadoDeCita`
    );
  }

  consultar(
    idDoctor?: number | null,
    fechaCita?: string | null
  ): Observable<ConsultaCitaMedica[]> {

    let params = new HttpParams();

    if (idDoctor) {
      params = params.set('idDoctor', idDoctor.toString());
    }

    if (fechaCita) {
      params = params.set('fechaCita', fechaCita);
    }

    return this.http.get<ConsultaCitaMedica[]>(
      `${this.apiUrl}/consulta`,
      { params }
    );
  }

  reportePorTipoCita(): Observable<ReporteCitaMedica[]> {
    return this.http.get<ReporteCitaMedica[]>(
      `${this.apiUrl}/reportePorTipoCita`
    );
  }

  reportePorEstadoCita(): Observable<ReporteCitaMedica[]> {
    return this.http.get<ReporteCitaMedica[]>(
      `${this.apiUrl}/reportePorEstadoCita`
    );
  }
}