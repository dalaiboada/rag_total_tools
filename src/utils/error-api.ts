/**
 * Error de dominio con código de estado HTTP asociado.
 */
class ErrorApi extends Error {
  readonly estadoHttp: number;

  constructor(estadoHttp: number, mensaje: string) {
    super(mensaje);
    this.estadoHttp = estadoHttp;
    this.name = "ErrorApi";
  }
}

export { ErrorApi };
