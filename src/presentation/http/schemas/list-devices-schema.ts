import { deviceResponseSchema } from "./device-response-schema.js";
import { errorResponseSchema } from "./error-response-schema.js";

export const listDevicesSchema = {
  tags: ["Devices"],
  summary: "Lista dispositivos",
  querystring: {
    type: "object",
    additionalProperties: false,
    properties: {
      limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
      cursor: { type: "string", minLength: 1 },
    },
  },
  response: {
    200: {
      type: "object",
      required: ["items", "nextCursor", "hasMore"],
      properties: {
        items: { type: "array", items: deviceResponseSchema },
        nextCursor: { anyOf: [{ type: "string" }, { type: "null" }] },
        hasMore: { type: "boolean" },
      },
    },
    400: errorResponseSchema,
  },
} as const;
