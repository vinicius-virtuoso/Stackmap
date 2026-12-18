import { Module } from "@nestjs/common";
import { TechnologiesController } from "./technologies.controller.js";

@Module({ controllers: [TechnologiesController] })
export class TechnologiesModule {}
