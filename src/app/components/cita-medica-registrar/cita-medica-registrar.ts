import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { forkJoin, finalize } from 'rxjs';

import {
  CitaMedicaService,
  UsuarioCita,
  CatalogoCita
} from '../../services/cita-medica';

import { CitaMedica } from '../../models/cita-medica';

@Component({
  selector: 'app-cita-medica-registrar',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './cita-medica-registrar.html',
  styleUrl: './cita-medica-registrar.css'
})
export class CitaMedicaRegistrar implements OnInit {

  private fb = inject(FormBuilder);
  private service = inject(CitaMedicaService);

  // ESTADO AUTOMATICO DEL REGISTRO

  private readonly estadoInicial = 'Activo';

  // LISTAS DESPLEGABLES

  pacientes = signal<UsuarioCita[]>([]);
  doctores = signal<UsuarioCita[]>([]);
  tiposCita = signal<CatalogoCita[]>([]);
  estadosCita = signal<CatalogoCita[]>([]);

  // ESTADOS DEL FORMULARIO

  mensaje = signal('');
  error = signal('');
  cargando = signal(true);
  guardando = signal(false);
  combosListos = signal(false);
  horaManual = signal(false);

  // HORAS Y MINUTOS

  horas = Array.from(
    { length: 12 },
    (_, i) => String(i + 1).padStart(2, '0')
  );

  minutos = Array.from(
    { length: 60 },
    (_, i) => String(i).padStart(2, '0')
  );

  // FORMULARIO

  formulario = this.fb.group({

    idPaciente: this.fb.control<number | null>(
      null, Validators.required
    ),

    idDoctor: this.fb.control<number | null>(
      null, Validators.required
    ),

    idTipoCita: this.fb.control<number | null>(
      null, Validators.required
    ),

    idEstadoCita: this.fb.control<number | null>(
      null, Validators.required
    ),

    fechaCita: ['', Validators.required],

    horaCita: ['', [
      Validators.required,
      Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
    ]],

    motivoConsulta: ['', Validators.required]

  });

  ngOnInit(): void {
    this.cargarCombos();
  }

  // ABRIR CALENDARIO

  abrirCalendario(input: HTMLInputElement): void {

    input.focus();

    try {

      if (typeof input.showPicker === 'function') {
        input.showPicker();
      }

    } catch {

      input.focus();

    }

  }

  // OBTENER HORA EN FORMATO DE 12 HORAS

  get horaSeleccionada(): string {

    const valor = this.formulario.controls.horaCita.value;

    if (!valor) return '';

    const hora = Number(valor.split(':')[0]);

    return String(hora % 12 || 12).padStart(2, '0');

  }

  get minutoSeleccionado(): string {

    const valor = this.formulario.controls.horaCita.value;

    return valor ? valor.split(':')[1] : '';

  }

  get periodoSeleccionado(): string {

    const valor = this.formulario.controls.horaCita.value;

    if (!valor) return '';

    return Number(valor.split(':')[0]) >= 12
      ? 'PM'
      : 'AM';

  }

  // ACTUALIZAR HORA

  actualizarHora(
    parte: 'hora' | 'minuto' | 'periodo',
    valor: string
  ): void {

    let hora = this.horaSeleccionada || '12';
    let minuto = this.minutoSeleccionado || '00';
    let periodo = this.periodoSeleccionado || 'AM';

    if (parte === 'hora') hora = valor;

    if (parte === 'minuto') minuto = valor;

    if (parte === 'periodo') periodo = valor;

    const hora24 =
      Number(hora) % 12 +
      (periodo === 'PM' ? 12 : 0);

    this.formulario.controls.horaCita.setValue(
      `${String(hora24).padStart(2, '0')}:${minuto}`
    );

    this.formulario.controls.horaCita.markAsTouched();

  }

  // CARGAR LISTAS DESPLEGABLES

  cargarCombos(): void {

    this.cargando.set(true);
    this.combosListos.set(false);
    this.error.set('');

    forkJoin({

      pacientes: this.service.listarPacientes(),
      doctores: this.service.listarDoctores(),
      tipos: this.service.listarTiposCita(),
      estados: this.service.listarEstadosCita()

    })
    .pipe(
      finalize(() => this.cargando.set(false))
    )
    .subscribe({

      next: (data) => {

        this.pacientes.set(data.pacientes);
        this.doctores.set(data.doctores);
        this.tiposCita.set(data.tipos);
        this.estadosCita.set(data.estados);

        this.combosListos.set(true);

      },

      error: () => {

        this.error.set(
          'No se pudieron cargar los datos del sistema.'
        );

      }

    });

  }

  // REGISTRAR CITA MEDICA

  registrar(): void {

    if (this.guardando()) return;

    this.mensaje.set('');
    this.error.set('');

    if (
      this.formulario.invalid ||
      !this.combosListos()
    ) {

      this.formulario.markAllAsTouched();

      this.error.set(
        'Complete correctamente todos los campos obligatorios.'
      );

      return;

    }

    const datos = this.formulario.getRawValue();

    if (
      datos.idPaciente == null ||
      datos.idDoctor == null ||
      datos.idTipoCita == null ||
      datos.idEstadoCita == null ||
      !datos.fechaCita ||
      !datos.horaCita ||
      !datos.motivoConsulta?.trim()
    ) {

      this.error.set(
        'Complete todos los campos obligatorios.'
      );

      return;

    }

    const cita: CitaMedica = {

      paciente: {
        idUsuario: datos.idPaciente
      },

      doctor: {
        idUsuario: datos.idDoctor
      },

      tipoCita: {
        idDataCatalogo: datos.idTipoCita
      },

      estadoCita: {
        idDataCatalogo: datos.idEstadoCita
      },

      fechaCita: datos.fechaCita,

      horaCita: datos.horaCita + ':00',

      motivoConsulta: datos.motivoConsulta.trim(),

      estado: this.estadoInicial

    };

    this.guardando.set(true);

    this.service.registrar(cita)
      .pipe(
        finalize(() => this.guardando.set(false))
      )
      .subscribe({

        next: () => {

          this.formulario.reset();
          this.horaManual.set(false);

          this.mensaje.set(
            'Cita médica registrada correctamente.'
          );

        },

        error: () => {

          this.error.set(
            'No se pudo registrar la cita médica.'
          );

        }

      });

  }

  // LIMPIAR FORMULARIO

  limpiar(): void {

    this.formulario.reset();
    this.horaManual.set(false);
    this.mensaje.set('');
    this.error.set('');

  }

}