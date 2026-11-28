export interface EspecialidadMedica {
  idEspecialidad?: number;
  doctor: { idUsuario: number; };
  especialidadTipo: { idDataCatalogo: number;};
  colegiatura?: string;
  estado: string;
}