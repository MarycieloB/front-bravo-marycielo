import { Routes } from '@angular/router';

import { MhBravoOchanteRegistrarComponente }
  from './components/mh-bravo-ochante-registrar-componente/mh-bravo-ochante-registrar-componente';

import { MhBravoOchanteConsultaComponente }
  from './components/mh-bravo-ochante-consulta-componente/mh-bravo-ochante-consulta-componente';

import { MhBravoOchanteReporteComponente }
  from './components/mh-bravo-ochante-reporte-componente/mh-bravo-ochante-reporte-componente';

export const routes: Routes = [

  // RUTA PRINCIPAL
  {
    path: '',
    redirectTo: 'bravo/registrar',
    pathMatch: 'full'
  },

  // ESPECIALIDAD MEDICA - BRAVO
  {
    path: 'bravo/registrar',
    component: MhBravoOchanteRegistrarComponente
  },
  {
    path: 'bravo/consulta',
    component: MhBravoOchanteConsultaComponente
  },
  {
    path: 'bravo/reporte',
    component: MhBravoOchanteReporteComponente
  },

  // CITA MEDICA - CORDERO
  {
    path: 'cordero/registrar',
    loadComponent: () =>
      import(
        './components/cita-medica-registrar/cita-medica-registrar'
      ).then(m => m.CitaMedicaRegistrar)
  },
  {
    path: 'cordero/consulta',
    loadComponent: () =>
      import(
        './components/cita-medica-consulta/cita-medica-consulta'
      ).then(m => m.CitaMedicaConsulta)
  },
  {
    path: 'cordero/reporte',
    loadComponent: () =>
      import(
        './components/cita-medica-reporte/cita-medica-reporte'
      ).then(m => m.CitaMedicaReporte)
  }

];