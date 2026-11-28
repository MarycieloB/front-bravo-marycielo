import {
  Component,
  inject,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  signal
} from '@angular/core';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';

import Chart from 'chart.js/auto';
import { forkJoin, Subscription } from 'rxjs';

import { EspecialidadMedicaService } from '../../services/especialidad-medica-service';

@Component({
  selector: 'app-mh-bravo-ochante-reporte-componente',
  imports: [
    MatToolbarModule,
    MatCardModule
  ],
  templateUrl: './mh-bravo-ochante-reporte-componente.html',
  styleUrl: './mh-bravo-ochante-reporte-componente.css'
})
export class MhBravoOchanteReporteComponente
  implements AfterViewInit, OnDestroy {

  private readonly service = inject(EspecialidadMedicaService);

  @ViewChild('graficoEspecialidad')
  graficoEspecialidad!: ElementRef<HTMLCanvasElement>;

  @ViewChild('graficoEstado')
  graficoEstado!: ElementRef<HTMLCanvasElement>;

  chartEspecialidad?: Chart;
  chartEstado?: Chart;

  private suscripcion?: Subscription;

  total = signal(0);
  mensaje = signal('');

  ngAfterViewInit(): void {

    this.suscripcion = forkJoin({

      especialidades: this.service.reportePorEspecialidad(),
      estados: this.service.reportePorEstado()

    }).subscribe({

      next: datos => {

        this.total.set(
          datos.especialidades.reduce(
            (suma, fila) => suma + fila.cantidad, 0
          )
        );

        this.chartEspecialidad = new Chart(
          this.graficoEspecialidad.nativeElement,
          {
            type: 'bar',

            data: {
              labels: datos.especialidades.map(
                fila => fila.nombre ?? 'Sin descripción'
              ),

              datasets: [{
                label: 'Cantidad de registros',

                data: datos.especialidades.map(
                  fila => fila.cantidad
                ),

                backgroundColor: [
                  '#3f51b5',
                  '#42a5f5',
                  '#26a69a'
                ]
              }]
            },

            options: {
              responsive: true,
              maintainAspectRatio: false,

              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    precision: 0
                  }
                }
              }
            }
          }
        );

        this.chartEstado = new Chart(
          this.graficoEstado.nativeElement,
          {
            type: 'doughnut',

            data: {
              labels: datos.estados.map(
                fila => fila.nombre === '1'
                  ? 'Activo'
                  : fila.nombre === '0'
                  ? 'Inactivo'
                  : fila.nombre ?? 'Sin estado'
              ),

              datasets: [{
                data: datos.estados.map(
                  fila => fila.cantidad
                ),

                backgroundColor: [
                  '#4caf50',
                  '#ef5350',
                  '#ffb300'
                ]
              }]
            },

            options: {
              responsive: true,
              maintainAspectRatio: false
            }
          }
        );
      },

      error: () => {
        this.mensaje.set('Error al cargar los reportes.');
      }

    });
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
    this.chartEspecialidad?.destroy();
    this.chartEstado?.destroy();
  }
}