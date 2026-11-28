import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { EspecialidadMedicaService } from '../../services/especialidad-medica-service';
import { Doctor } from '../../models/doctor';
import { EspecialidadTipo } from '../../models/especialidad-tipo';
import { ConsultaEspecialidad } from '../../models/consulta-especialidad';

@Component({
  selector: 'app-mh-bravo-ochante-consulta-componente',
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './mh-bravo-ochante-consulta-componente.html',
  styleUrl: './mh-bravo-ochante-consulta-componente.css'
})
export class MhBravoOchanteConsultaComponente implements OnInit {

  private readonly service = inject(EspecialidadMedicaService);

  doctores = signal<Doctor[]>([]);
  especialidades = signal<EspecialidadTipo[]>([]);
  resultados = signal<ConsultaEspecialidad[]>([]);

  idDoctor = 0;
  idTipo = 0;

  mensaje = signal('');

  displayedColumns: string[] = [
    'idEspecialidad',
    'doctor',
    'especialidad',
    'colegiatura',
    'estado'
  ];

  ngOnInit(): void {

    this.service.listarDoctores().subscribe({
      next: datos => this.doctores.set(datos),
      error: () => this.mensaje.set('Error al cargar doctores.')
    });

    this.service.listarEspecialidadTipo().subscribe({
      next: datos => this.especialidades.set(datos),
      error: () => this.mensaje.set('Error al cargar especialidades.')
    });

    this.consultar();
  }

  consultar(): void {

    this.service.consultar(this.idDoctor, this.idTipo)
      .subscribe({

        next: datos => {
          this.resultados.set(datos);

          this.mensaje.set(datos.length === 0
            ? 'No se encontraron resultados.'
            : '');
        },

        error: () => {
          this.resultados.set([]);
          this.mensaje.set('Error al realizar la consulta.');
        }

      });
  }

  limpiar(): void {
    this.idDoctor = 0;
    this.idTipo = 0;
    this.consultar();
  }
}