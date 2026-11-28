import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ConsultaEspecialidad } from '../models/consulta-especialidad';
import { ReporteEspecialidad } from '../models/reporte-especialidad';
import { EspecialidadMedica } from '../models/especialidad-medica';
import { Doctor } from '../models/doctor';
import { EspecialidadTipo } from '../models/especialidad-tipo';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadMedicaService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl =
    'https://upc-examen-grupo-01-backend.onrender.com';

  // Listar doctores
  listarDoctores(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(
      `${this.baseUrl}/api/util/listaDoctores`
    );
  }

  // Listar tipos de especialidad
  listarEspecialidadTipo(): Observable<EspecialidadTipo[]> {
    return this.http.get<EspecialidadTipo[]>(
      `${this.baseUrl}/api/util/listaEspecialidadMedica`
    );
  }

  // Registrar especialidad médica
  registrarEspecialidad(
    especialidad: EspecialidadMedica
  ): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/api/especialidadMedica`,
      especialidad
    );
  }

  // Consulta por dos campos
  consultar(
    idDoctor: number,
    idTipo: number
  ): Observable<ConsultaEspecialidad[]> {
    return this.http.get<ConsultaEspecialidad[]>(
      `${this.baseUrl}/api/especialidadMedica/consulta`,
      {
        params: {
          idDoctor: idDoctor,
          idTipo: idTipo
        }
      }
    );
  }

  // Reporte por especialidad
  reportePorEspecialidad(): Observable<ReporteEspecialidad[]> {
    return this.http.get<ReporteEspecialidad[]>(
      `${this.baseUrl}/api/especialidadMedica/reporte`
    );
  }

  // Reporte por estado
  reportePorEstado(): Observable<ReporteEspecialidad[]> {
    return this.http.get<ReporteEspecialidad[]>(
      `${this.baseUrl}/api/especialidadMedica/reporteEstado`
    );
  }
}