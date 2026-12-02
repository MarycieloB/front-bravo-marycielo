import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { finalize } from 'rxjs';

import {
  CitaMedicaService,
  UsuarioCita
} from '../../services/cita-medica';

import {
  ConsultaCitaMedica
} from '../../models/consulta-cita-medica';

@Component({
  selector: 'app-cita-medica-consulta',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './cita-medica-consulta.html',
  styleUrl: './cita-medica-consulta.css'
})
export class CitaMedicaConsulta implements OnInit {

  private service = inject(CitaMedicaService);
  private fb = inject(FormBuilder);

  doctores = signal<UsuarioCita[]>([]);
  citas = signal<ConsultaCitaMedica[]>([]);

  cargando = signal(false);
  error = signal('');
  errorDoctores = signal('');
  consultaRealizada = signal(false);

  formulario = this.fb.group({
    idDoctor: this.fb.control<number | null>(null),
    fechaCita: this.fb.nonNullable.control('')
  });

  ngOnInit(): void {
    this.cargarDoctores();
    this.consultar();
  }

  cargarDoctores(): void {

    this.errorDoctores.set('');

    this.service.listarDoctores().subscribe({
      next: (data) => {
        this.doctores.set(data);
      },
      error: () => {
        this.errorDoctores.set(
          'No se pudo cargar la lista de doctores.'
        );
      }
    });
  }

  consultar(): void {

    if (this.cargando()) {
      return;
    }

    this.cargando.set(true);
    this.error.set('');
    this.consultaRealizada.set(false);
    this.citas.set([]);

    const filtros = this.formulario.getRawValue();

    this.service.consultar(
      filtros.idDoctor,
      filtros.fechaCita
    )
    .pipe(
      finalize(() => this.cargando.set(false))
    )
    .subscribe({
      next: (data) => {
        this.citas.set(data);
        this.consultaRealizada.set(true);
      },
      error: () => {
        this.error.set(
          'No se pudieron consultar las citas médicas.'
        );
      }
    });
  }

  limpiar(): void {

    this.formulario.reset({
      idDoctor: null,
      fechaCita: ''
    });

    this.consultar();
  }
}