import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import helmet from "helmet";
import { AppModule } from "./app.module.js";
import { env } from "./env.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // a API só recebe chamadas do BFF (protegidas pelo BFF_SECRET): confiar no X-Forwarded-For dele para o rate limit por IP
  app.set("trust proxy", env.TRUST_PROXY_HOPS);
  app.use(helmet());
  app.enableShutdownHooks();
  await app.listen(env.PORT);
}

bootstrap();
