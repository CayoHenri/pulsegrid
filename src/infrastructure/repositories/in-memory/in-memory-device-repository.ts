import { Device } from "../../../domain/entities/device/device.js";
import { DeviceRepository } from "../../../domain/repositories/device-repository.js";
import type { FindDevicesOptions } from "../../../domain/repositories/device-repository.js";

export class InMemoryDeviceRepository implements DeviceRepository {
  private readonly devices: Device[] = [];

  public async create(device: Device): Promise<void> {
    this.devices.push(device);
  }

  public async findById(id: string): Promise<Device | null> {
    return this.devices.find((device) => device.id === id) ?? null;
  }

  public async findAll(options: FindDevicesOptions): Promise<Device[]> {
    const ordered = [...this.devices].sort(
      (left, right) =>
        right.createdAt.getTime() - left.createdAt.getTime() ||
        right.id.localeCompare(left.id),
    );
    const afterCursor = options.cursor
      ? ordered.filter((device) =>
          device.createdAt.toISOString() < options.cursor!.createdAt ||
          (device.createdAt.toISOString() === options.cursor!.createdAt &&
            device.id.localeCompare(options.cursor!.id) < 0),
        )
      : ordered;

    return afterCursor.slice(0, options.limit);
  }
}
