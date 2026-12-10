import { DeviceRepository } from "../../../domain/repositories/device-repository.js";
import { DeviceOutput, toDeviceOutput } from "../device-output.js";
import type { Device } from "../../../domain/entities/device/device.js";
import { CursorPagination } from "../../pagination/cursor-pagination.js";
import { InvalidPaginationParameterError } from "../../pagination/pagination-errors.js";
import {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
} from "../../pagination/pagination-limits.js";
import type { CursorPage } from "../../../domain/pagination/cursor-pagination.js";
import type { ListDevicesInput } from "./list-devices-input.js";
import {
  decodeDeviceCursor,
  encodeDeviceCursor,
} from "../../pagination/device-cursor.js";

export class ListDevicesUseCase {
  constructor(private readonly deviceRepository: DeviceRepository) {}

  public async execute(
    input: ListDevicesInput = {},
  ): Promise<CursorPage<DeviceOutput>> {
    const limit = input.limit ?? DEFAULT_PAGE_LIMIT;
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_LIMIT) {
      throw new InvalidPaginationParameterError(
        `Limit must be an integer between 1 and ${MAX_PAGE_LIMIT}.`,
      );
    }

    const pagination = new CursorPagination<Device>(limit, (device) =>
      encodeDeviceCursor({
        createdAt: device.createdAt.toISOString(),
        id: device.id,
      }),
    );
    const devices = await this.deviceRepository.findAll({
      limit: pagination.fetchLimit,
      cursor: input.cursor ? decodeDeviceCursor(input.cursor) : undefined,
    });

    const page = pagination.createPage(devices);
    return { ...page, items: page.items.map(toDeviceOutput) };
  }
}
