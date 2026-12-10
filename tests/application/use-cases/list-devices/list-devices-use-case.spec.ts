import { beforeEach, describe, expect, it, vi } from "vitest";
import { InMemoryDeviceRepository } from "../../../../src/infrastructure/repositories/in-memory/in-memory-device-repository.js";
import { ListDevicesUseCase } from "../../../../src/application/use-cases/list-devices/list-devices-use-case.js";
import { Device } from "../../../../src/domain/entities/device/device.js";

describe("ListDevicesUseCase", () => {
  let repository: InMemoryDeviceRepository;
  let sut: ListDevicesUseCase;

  beforeEach(() => {
    repository = new InMemoryDeviceRepository();
    sut = new ListDevicesUseCase(repository);
  });

  it("should return a list of devices", async () => {
    const device1 = Device.create({
      name: "Sensor 01",
      type: "TEMPERATURE",
      location: "Estufa A",
    });

    const device2 = new Device({
      name: "Sensor 02",
      type: "HUMIDITY",
      location: "Estufa B",
      status: "INACTIVE",
      createdAt: new Date("2020-01-01"),
    });

    await repository.create(device1);
    await repository.create(device2);

    const result = await sut.execute();

    expect(result.items).toHaveLength(2);
    expect(result.items[0].id).toBe(device1.id);
    expect(result.items[1].id).toBe(device2.id);
    expect(result.items).toEqual([device1, device2].map((device) => ({
      id: device.id, name: device.name, type: device.type, location: device.location,
      status: device.status, createdAt: device.createdAt,
    })));
    expect(result).toMatchObject({ nextCursor: null, hasMore: false });
  });

  it("should return an empty page when no devices exist", async () => {
    await expect(sut.execute()).resolves.toEqual({
      items: [],
      nextCursor: null,
      hasMore: false,
    });
  });

  it("should return a cursor for the next page", async () => {
    const oldest = new Device({ name: "Old", type: "TEMPERATURE", location: "Lab", status: "ACTIVE", createdAt: new Date("2020-01-01") });
    const middle = new Device({ name: "Middle", type: "TEMPERATURE", location: "Lab", status: "ACTIVE", createdAt: new Date("2021-01-01") });
    const newest = new Device({ name: "Newest", type: "TEMPERATURE", location: "Lab", status: "ACTIVE", createdAt: new Date("2022-01-01") });
    await repository.create(oldest);
    await repository.create(middle);
    await repository.create(newest);

    const firstPage = await sut.execute({ limit: 2 });
    const secondPage = await sut.execute({ limit: 2, cursor: firstPage.nextCursor! });

    expect(firstPage.items.map((device) => device.id)).toEqual([newest.id, middle.id]);
    expect(firstPage.hasMore).toBe(true);
    expect(firstPage.nextCursor).toBeTruthy();
    expect(secondPage.items.map((device) => device.id)).toEqual([oldest.id]);
    expect(secondPage).toMatchObject({ nextCursor: null, hasMore: false });
  });

  it("should propagate repository failures", async () => {
    const error = new Error("Database unavailable");
    vi.spyOn(repository, "findAll").mockRejectedValueOnce(error);
    await expect(sut.execute()).rejects.toBe(error);
  });
});
