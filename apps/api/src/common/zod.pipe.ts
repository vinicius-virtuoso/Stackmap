import { BadRequestException, type PipeTransform } from "@nestjs/common";
import { z } from "zod";

export class ZodPipe<T extends z.ZodType> implements PipeTransform<unknown, z.output<T>> {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.output<T> {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        code: "validation_error",
        message: "Dados inválidos",
        details: z.flattenError(result.error),
      });
    }
    return result.data;
  }
}
