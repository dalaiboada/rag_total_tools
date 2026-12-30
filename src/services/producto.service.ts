import * as prodRepo from "@/repositories/producto.repository";
import { vectorizarDoc, vectorizarQuery } from "@/services/embeddings.service";
import { elimChunksProd, indexarManual } from "@/services/manual-chunk.service";
import { ErrorApi } from "@/utils/error-api";
import { extraerChunksPdf } from "@/utils/pdf";

import type { ActProd, EspecProd, NuevoProd, Producto, ProductoPublico } from "@/db/schemas";
import type { ProdBusq } from "@/repositories";

type ProdConAviso = Producto & { aviso?: string };

async function obtenerProds(filtros?: {
  soloActivos?: boolean;
  subcategoriaId?: string;
}): Promise<ProductoPublico[]> {
  return prodRepo.listarProds(filtros);
}

async function obtenerMasVendidos(limite?: number): Promise<ProductoPublico[]> {
  return prodRepo.listarMasVendidos(limite);
}

async function obtenerProdId(id: string): Promise<ProductoPublico> {
  const producto = await prodRepo.buscarProdId(id);
  if (!producto) {
    throw new ErrorApi(404, "Producto no encontrado");
  }

  return producto;
}

async function obtenerProdSku(sku: string): Promise<ProductoPublico> {
  const producto = await prodRepo.buscarProdSku(sku);
  if (!producto) {
    throw new ErrorApi(404, "Producto no encontrado");
  }

  return producto;
}

/**
 * Busca productos activos por similitud semántica y léxica con stock total.
 */
async function buscarProdsRag(
  consulta: string,
  limite = 12,
): Promise<ProdBusq[]> {
  const limpio = consulta.trim();
  if (!limpio) {
    return [];
  }

  const vector = await vectorizarQuery(limpio);
  return prodRepo.buscarProdsRag(limpio, vector, limite);
}

/**
 * Crea un producto, genera su embedding e indexa su manual PDF si se proporciona.
 *
 * @param datos - Datos del producto a crear.
 * @returns Producto creado, con `aviso` si falló el procesamiento del PDF.
 */
async function crearProd(datos: NuevoProd): Promise<ProdConAviso> {
  const embedding = await vectorizarDoc(armarTextoProd(datos));
  const creado = await prodRepo.crearProd({ ...datos, embedding });

  if (!datos.manualUrl) {
    return creado;
  }

  const aviso = await procesarManual(
    creado.id,
    creado.sku,
    creado.nombre,
    datos.manualUrl,
  );

  return aviso ? { ...creado, aviso } : creado;
}

/**
 * Actualiza un producto, regenera su embedding si cambian datos descriptivos
 * y re-indexa o elimina su manual según `manualUrl`.
 *
 * @param id - UUID del producto.
 * @param datos - Campos a actualizar.
 * @returns Producto actualizado, con `aviso` si falló el procesamiento del PDF.
 */
async function actProd(id: string, datos: ActProd): Promise<ProdConAviso> {
  const actual = await obtenerProdId(id);
  const embedding = cambiaTexto(datos)
    ? await vectorizarDoc(armarTextoProd({ ...actual, ...datos }))
    : undefined;

  const actualizado = await prodRepo.actProd(id, { ...datos, embedding });
  if (!actualizado) {
    throw new ErrorApi(404, "Producto no encontrado");
  }

  if (datos.manualUrl === null) {
    await elimChunksProd(id);
    return actualizado;
  }

  if (!datos.manualUrl || datos.manualUrl === actual.manualUrl) {
    return actualizado;
  }

  const aviso = await procesarManual(
    actualizado.id,
    actualizado.sku,
    actualizado.nombre,
    datos.manualUrl,
  );

  return aviso ? { ...actualizado, aviso } : actualizado;
}

async function elimProd(id: string): Promise<Producto> {
  const eliminado = await prodRepo.elimProd(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Producto no encontrado");
  }

  return eliminado;
}

// --- Internos ---

function cambiaTexto(datos: ActProd): boolean {
  return (
    datos.sku !== undefined ||
    datos.nombre !== undefined ||
    datos.descripcion !== undefined ||
    datos.caracteristicas !== undefined ||
    datos.especificaciones !== undefined ||
    datos.incluye !== undefined
  );
}

function textoEspec(espec?: EspecProd): string[] {
  if (!espec) return [];

  return Object.entries(espec).flatMap(([clave, valor]) =>
    typeof valor === "string"
      ? [`${clave}: ${valor}`]
      : Object.entries(valor).map(([subClave, subValor]) => `${clave} ${subClave}: ${subValor}`),
  );
}

function armarTextoProd(datos: {
  sku: string;
  nombre: string;
  descripcion?: string | null;
  caracteristicas?: string[];
  especificaciones?: EspecProd;
  incluye?: string[];
}): string {
  const partes = [
    datos.sku,
    datos.nombre,
    datos.descripcion ?? "",
    ...(datos.caracteristicas ?? []),
    ...textoEspec(datos.especificaciones),
    ...(datos.incluye ?? []),
  ];

  return partes.filter(Boolean).join(" ");
}

async function procesarManual(
  productoId: string,
  sku: string,
  nombre: string,
  manualUrl: string,
): Promise<string | undefined> {
  try {
    const contenidos = await extraerChunksPdf(manualUrl, `${sku} - ${nombre}`);
    await indexarManual({ productoId, contenidos, reemplazar: true });
    return undefined;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "Error desconocido";
    console.error(`Error al procesar manual del producto ${sku}:`, error);
    return `El producto se guardó correctamente, pero no se pudo procesar el manual PDF: ${detalle}`;
  }
}

export {
  obtenerProds,
  obtenerMasVendidos,
  obtenerProdId,
  obtenerProdSku,
  buscarProdsRag,
  crearProd,
  actProd,
  elimProd,
};
