import { Module } from "@nestjs/common";
import { MeTechnologiesModule } from "../me-technologies/me-technologies.module.js";
import { ProfilesController } from "./profiles.controller.js";

@Module({ imports: [MeTechnologiesModule], controllers: [ProfilesController] })
export class ProfilesModule {}
