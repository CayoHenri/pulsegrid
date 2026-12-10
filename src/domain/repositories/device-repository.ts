import { Device } from "../entities/device/device.js";
import type { CursorPaginationOptions } from "../pagination/cursor-pagination.js";

export interface DeviceCursor {
  createdAt: string;
  id: string;
}

export type FindDevicesOptions = CursorPaginationOptions<DeviceCursor>;

export interface DeviceRepository {
  create(device: Device): Promise<void>;
  findById(id: string): Promise<Device | null>;
  findAll(options: FindDevicesOptions): Promise<Device[]>;
}
