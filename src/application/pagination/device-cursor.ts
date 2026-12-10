import { decodeCursor, encodeCursor } from "./cursor-token.js";
import type { DeviceCursor } from "../../domain/repositories/device-repository.js";

export type { DeviceCursor } from "../../domain/repositories/device-repository.js";

export function encodeDeviceCursor(cursor: DeviceCursor): string {
  return encodeCursor(cursor);
}

export function decodeDeviceCursor(value: string): DeviceCursor {
  return decodeCursor(value, isDeviceCursor);
}

function isDeviceCursor(value: unknown): value is DeviceCursor {
  if (typeof value !== "object" || value === null) return false;
  const cursor = value as Record<string, unknown>;
  const createdAt = cursor.createdAt;
  const isIsoTimestamp =
    typeof createdAt === "string" &&
    Number.isFinite(Date.parse(createdAt)) &&
    new Date(createdAt).toISOString() === createdAt;

  return (
    typeof cursor.id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cursor.id) &&
    isIsoTimestamp
  );
}
