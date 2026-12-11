import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

type AnyError = FetchBaseQueryError | SerializedError | undefined | unknown;

interface ApiErrorBody {
  error?: string;
  details?: Record<string, string[] | undefined>;
}

function body(error: AnyError): ApiErrorBody | undefined {
  if (error && typeof error === "object" && "data" in error && error.data && typeof error.data === "object") {
    return error.data as ApiErrorBody;
  }
  return undefined;
}

/** Código HTTP de un error de RTK Query (o undefined). */
export function errorStatus(error: AnyError): number | undefined {
  if (error && typeof error === "object" && "status" in error && typeof error.status === "number") {
    return error.status;
  }
  return undefined;
}

/** Mensaje legible de un error de la API. */
export function errorMessage(error: AnyError, fallback = "Ocurrió un error"): string {
  return body(error)?.error ?? (error instanceof Error ? error.message : fallback);
}

/** Errores por campo que devuelve la API en los 400 ({ details: { campo: [msg] } }). */
export function fieldErrors(error: AnyError): Record<string, string[] | undefined> {
  return body(error)?.details ?? {};
}
