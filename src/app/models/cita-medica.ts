export interface CitaMedica {
    idCita?: number;
    paciente: {
        idUsuario: number;
    };
    doctor: {
        idUsuario: number;
    };
    tipoCita: {
        idDataCatalogo: number;
    };
    estadoCita: {
        idDataCatalogo: number;
    };
    fechaCita: string;
    horaCita: string;
    motivoConsulta: string;
    estado: string;
}