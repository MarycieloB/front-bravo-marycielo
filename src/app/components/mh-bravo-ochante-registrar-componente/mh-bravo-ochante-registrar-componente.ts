import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { EspecialidadMedicaService }
  from '../../services/especialidad-medica-service';

import { Doctor } from '../../models/doctor';
import { EspecialidadTipo } from '../../models/especialidad-tipo';
import { EspecialidadMedica } from '../../models/especialidad-medica';

@Component({
  selector: 'app-mh-bravo-ochante-registrar-componente',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
 templateUrl: './mh-bravo-ochante-registrar-componente.html',
styleUrl: './mh-bravo-ochante-registrar-componente.css'
})
export class MhBravoOchanteRegistrarComponente implements OnInit {

  private readonly especialidadService =
    inject(EspecialidadMedicaService);

  private readonly fb = inject(FormBuilder);

  formulario!: FormGroup;

  doctores: Doctor[] = [];
  especialidadesTipo: EspecialidadTipo[] = [];

  mensajeExito = '';
  mensajeError = '';

  ngOnInit(): void {

    this.formulario = this.fb.group({

      doctor: [
        null,
        Validators.required
      ],

      especialidadTipo: [
        null,
        Validators.required
      ],

      colegiatura: [
        '',
        Validators.maxLength(45)
      ]

    });

    this.cargarDoctores();
    this.cargarEspecialidadesTipo();
  }

  cargarDoctores(): void {

    this.especialidadService.listarDoctores().subscribe({

      next: (respuesta) => {
        this.doctores = respuesta;
      },

      error: () => {
        this.mensajeError =
          'No se pudieron cargar los doctores.';
      }

    });
  }

  cargarEspecialidadesTipo(): void {

    this.especialidadService
      .listarEspecialidadTipo()
      .subscribe({

        next: (respuesta) => {
          this.especialidadesTipo = respuesta;
        },

        error: () => {
          this.mensajeError =
            'No se pudieron cargar las especialidades.';
        }

      });
  }

  registrar(): void {

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();
      return;

    }

    const especialidad: EspecialidadMedica = {

      doctor: {
        idUsuario: this.formulario.value.doctor
      },

      especialidadTipo: {
        idDataCatalogo:
          this.formulario.value.especialidadTipo
      },

      colegiatura:
        this.formulario.value.colegiatura,

      estado: '1'
    };

    this.especialidadService
      .registrarEspecialidad(especialidad)
      .subscribe({

        next: (respuesta) => {

          this.mensajeError = '';

          this.mensajeExito =
            respuesta?.mensaje ??
            'Especialidad médica registrada correctamente.';

          this.limpiarFormulario();
        },

        error: (error) => {

          this.mensajeExito = '';

          this.mensajeError =
            error.error?.mensaje ??
            'No se pudo registrar la especialidad médica.';
        }

      });
  }

  limpiarFormulario(): void {

    this.formulario.reset();

    this.formulario.markAsPristine();
    this.formulario.markAsUntouched();
  }

  cancelar(): void {

    this.mensajeExito = '';
    this.mensajeError = '';

    this.limpiarFormulario();
  }
}