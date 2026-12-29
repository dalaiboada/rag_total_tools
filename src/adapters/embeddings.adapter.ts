import { CohereClientV2, CohereError, CohereTimeoutError } from "cohere-ai";

import { ErrorApi } from "@/utils/error-api";

import type { Cohere } from "cohere-ai";

type TipoEntrada = "documento" | "consulta";

type Vector = number[];

/**
 * Contrato estable para proveedores de generación de embeddings.
 */
interface AdapterEmbeddings {
  readonly dims: number;
  /**
   * Genera vectores numéricos para una lista de textos.
   *
   * @param textos - Textos a vectorizar.
   * @param tipo - Propósito del texto ("documento" o "consulta").
   * @returns Lista de vectores en el mismo orden de entrada.
   */
  generar(textos: string[], tipo: TipoEntrada): Promise<Vector[]>;
}

/**
 * Opciones de configuración para el adapter de Cohere.
 */
interface OpcionesCohere {
  apiKey: string;
  modelo: string;
  dims?: number;
}

/**
 * Adapter de embeddings respaldado por la API v2 de Cohere.
 *
 * @example
 * const adapter = new CohereEmbeddings({ apiKey: process.env.COHERE_API_KEY! });
 * const [vec] = await adapter.generar(["taladro percutor"], "consulta");
 */
class CohereEmbeddings implements AdapterEmbeddings {
  readonly dims: number;
  private readonly cliente: CohereClientV2;
  private readonly modelo: string;

  constructor(opciones: OpcionesCohere) {
    if (!opciones.apiKey.trim()) {
      throw new ErrorApi(500, "COHERE_API_KEY no está configurada");
    }

    this.cliente = new CohereClientV2({ token: opciones.apiKey });
    this.modelo = opciones.modelo.trim();
    this.dims = opciones.dims ?? DIMS_DEFECTO;
  }

  /**
   * Vectoriza textos en lotes usando el modelo configurado en Cohere.
   *
   * @param textos - Textos a convertir en embeddings.
   * @param tipo - Tipo de entrada ("documento" para indexar, "consulta" para buscar).
   * @returns Vectores de embeddings con las dimensiones del modelo.
   */
  async generar(textos: string[], tipo: TipoEntrada): Promise<Vector[]> {
    if (textos.length === 0) {
      return [];
    }

    const inputType = MAPA_TIPO_COHERE[tipo];
    const lotes = dividirEnLotes(textos, MAX_LOTE_COHERE);
    const resultado: Vector[] = [];

    for (const lote of lotes) {
      const vectores = await this.enviarLote(lote, inputType);
      resultado.push(...vectores);
    }

    return resultado;
  }

  private async enviarLote(
    lote: string[],
    inputType: Cohere.EmbedInputType,
  ): Promise<Vector[]> {
    try {
      const res = await this.cliente.embed({
        texts: lote,
        model: this.modelo,
        inputType,
        embeddingTypes: ["float"],
        truncate: "END",
      });

      const vectores = res.embeddings.float;
      if (!vectores || vectores.length !== lote.length) {
        throw new ErrorApi(502, "Respuesta incompleta del servicio de embeddings");
      }

      for (const vec of vectores) {
        validarVector(vec, this.dims);
      }

      return vectores;
    } catch (error) {
      throw mapearErrorEmbeddings(error);
    }
  }
}

// --- Internos ---

const DIMS_DEFECTO = 1024;
const MAX_LOTE_COHERE = 96;

const MAPA_TIPO_COHERE: Record<TipoEntrada, Cohere.EmbedInputType> = {
  documento: "search_document",
  consulta: "search_query",
};

function dividirEnLotes(textos: string[], tamano: number): string[][] {
  const lotes: string[][] = [];
  for (let i = 0; i < textos.length; i += tamano) {
    lotes.push(textos.slice(i, i + tamano));
  }

  return lotes;
}

function validarVector(vec: Vector, dimsEsperadas: number): void {
  if (vec.length !== dimsEsperadas) {
    throw new ErrorApi(
      502,
      `Dimensión de embedding inválida: esperada ${dimsEsperadas}, recibida ${vec.length}`,
    );
  }
}

function mapearErrorEmbeddings(error: unknown): ErrorApi {
  if (error instanceof ErrorApi) {
    return error;
  }

  if (error instanceof CohereTimeoutError) {
    return new ErrorApi(504, "Tiempo de espera agotado al generar embeddings");
  }

  if (error instanceof CohereError) {
    return new ErrorApi(502, "Error al comunicarse con el servicio de embeddings");
  }

  return new ErrorApi(500, "Error inesperado al generar embeddings");
}

export { CohereEmbeddings };

export type { AdapterEmbeddings, OpcionesCohere, TipoEntrada, Vector };
