import { Routes } from '@angular/router';

import { MhBravoOchanteRegistrarComponente } from './components/mh-bravo-ochante-registrar-componente/mh-bravo-ochante-registrar-componente';

import { MhBravoOchanteConsultaComponente } from './components/mh-bravo-ochante-consulta-componente/mh-bravo-ochante-consulta-componente';

import { MhBravoOchanteReporteComponente } from './components/mh-bravo-ochante-reporte-componente/mh-bravo-ochante-reporte-componente';

export const routes: Routes = [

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

  {
    path: '',
    redirectTo: 'bravo/registrar',
    pathMatch: 'full'
  }

];