import { Module } from "@nestjs/common";
import { MeTechnologiesController } from "./me-technologies.controller.js";
import { MeTechnologiesService } from "./me-technologies.service.js";

@Module({
  controllers: [MeTechnologiesController],
  providers: [MeTechnologiesService],
  exports: [MeTechnologiesService],
})
export class MeTechnologiesModule {}
