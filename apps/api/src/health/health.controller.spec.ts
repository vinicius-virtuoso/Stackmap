import { ServiceUnavailableException } from "@nestjs/common";
import type { Db } from "../database/db.js";
import { HealthController } from "./health.controller.js";

const dbWith = (execute: () => Promise<unknown>) => ({ execute }) as unknown as Db;

describe("HealthController", () => {
  it("responde ok quando o banco responde", async () => {
    const controller = new HealthController(dbWith(async () => []));
    await expect(controller.check()).resolves.toEqual({ status: "ok", database: "up" });
  });

  it("responde 503 quando o banco cai", async () => {
    const controller = new HealthController(dbWith(async () => Promise.reject(new Error("down"))));
    await expect(controller.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
