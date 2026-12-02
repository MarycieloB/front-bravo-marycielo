import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  inject,
  signal,
  DestroyRef
} from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, finalize } from 'rxjs';

import Chart from 'chart.js/auto';

import {
  CitaMedicaService
} from '../../services/cita-medica';

@Component({
  selector: 'app-cita-medica-reporte',
  standalone: true,
  imports: [
    MatButtonModule
  ],
  templateUrl: './cita-medica-reporte.html',
  styleUrl: './cita-medica-reporte.css'
})
export class CitaMedicaReporte
  implements AfterViewInit, OnDestroy {

  private service = inject(CitaMedicaService);
  private destroyRef = inject(DestroyRef);

  @ViewChild('graficoTipo', { static: true })
  graficoTipo!: ElementRef<HTMLCanvasElement>;

  @ViewChild('graficoEstado', { static: true })
  graficoEstado!: ElementRef<HTMLCanvasElement>;

  private chartTipo?: Chart<'bar'>;
  private chartEstado?: Chart<'doughnut'>;

  cargando = signal(false);
  error = signal('');
  totalCitas = signal(0);

  ngAfterViewInit(): void {
    this.cargarReportes();
  }

  cargarReportes(): void {

    if (this.cargando()) {
      return;
    }

    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      tipos: this.service.reportePorTipoCita(),
      estados: this.service.reportePorEstadoCita()
    })
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false))
    )
    .subscribe({
      next: (data) => {

        this.totalCitas.set(
          data.tipos.reduce(
            (total, item) => total + item.cantidad,
            0
          )
        );

        this.chartTipo?.destroy();
        this.chartEstado?.destroy();

        this.chartTipo = new Chart(
          this.graficoTipo.nativeElement,
          {
            type: 'bar',
            data: {
              labels: data.tipos.map(
                item => item.descripcion
              ),
              datasets: [{
                label: 'Cantidad de citas',
                data: data.tipos.map(
                  item => item.cantidad
                ),
                backgroundColor: '#6366f1',
                borderColor: '#4338ca',
                borderWidth: 1,
                borderRadius: 8
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false
                }
              },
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
              labels: data.estados.map(
                item => item.descripcion
              ),
              datasets: [{
                data: data.estados.map(
                  item => item.cantidad
                ),
                backgroundColor: [
                  '#6366f1',
                  '#10b981',
                  '#f59e0b',
                  '#ef4444',
                  '#0ea5e9',
                  '#a855f7'
                ],
                borderColor: '#ffffff',
                borderWidth: 3
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              cutout: '65%',
              plugins: {
                legend: {
                  position: 'bottom'
                }
              }
            }
          }
        );

      },
      error: () => {
        this.error.set(
          'No se pudieron cargar los reportes.'
        );
      }
    });
  }

  ngOnDestroy(): void {
    this.chartTipo?.destroy();
    this.chartEstado?.destroy();
  }
}