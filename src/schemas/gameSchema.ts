
import { z } from "zod";

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getTodayLocal(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const hardwareRequirementsSchema = z.object({
  cpu: z
    .string()
    .trim()
    .min(2, "Ingresá el procesador requerido")
    .max(100, "El procesador no puede superar los 100 caracteres"),

  gpu: z
    .string()
    .trim()
    .min(2, "Ingresá la placa de video requerida")
    .max(100, "La placa de video no puede superar los 100 caracteres"),

  ramGB: z
    .number({
      error: "Ingresá una cantidad válida de RAM",
    })
    .positive("La RAM debe ser mayor a cero")
    .max(1024, "Revisá la cantidad de RAM"),

  storageGB: z
    .number({
      error: "Ingresá el espacio requerido",
    })
    .positive("El almacenamiento debe ser mayor a cero")
    .max(100000, "Revisá el almacenamiento"),

  os: z
    .string()
    .trim()
    .min(2, "Ingresá el sistema operativo requerido")
    .max(100, "El sistema operativo no puede superar los 100 caracteres"),
});

export const gameSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "El título debe tener al menos 2 caracteres")
      .max(100, "El título no puede superar los 100 caracteres"),

    price: z
      .number({
        error: "Ingresá un precio válido",
      })
      .min(0, "El precio no puede ser negativo")
      .max(999999999, "El precio no puede superar los $999.999.999"),

    category: z
      .string()
      .trim()
      .min(2, "Ingresá una categoría")
      .max(50, "La categoría no puede superar los 50 caracteres"),

    image: z
      .string()
      .trim()
      .min(1, "Ingresá la URL o ruta de la imagen")
      .max(2048, "La ruta de la imagen no puede superar los 2048 caracteres"),

    description: z
      .string()
      .trim()
      .min(10, "La descripción debe tener al menos 10 caracteres")
      .max(2000, "La descripción no puede superar los 2000 caracteres"),

    requirements: z
      .string()
      .trim()
      .min(5, "Ingresá los requisitos del sistema")
      .max(2000, "Los requisitos no pueden superar los 2000 caracteres"),

    developer: z
      .string()
      .trim()
      .min(2, "Ingresá el nombre del desarrollador")
      .max(100, "El desarrollador no puede superar los 100 caracteres"),

    status: z.enum(["released", "upcoming"], {
      error: "Seleccioná el estado del videojuego",
    }),

    releaseDate: z.string().optional(),

    systemRequirements: z
      .object({
        minimum: hardwareRequirementsSchema,
        recommended: hardwareRequirementsSchema.optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status !== "upcoming") {
      return;
    }

    if (!data.releaseDate) {
      ctx.addIssue({
        code: "custom",
        path: ["releaseDate"],
        message: "Ingresá la fecha de lanzamiento",
      });
      return;
    }

    if (!isValidDate(data.releaseDate)) {
      ctx.addIssue({
        code: "custom",
        path: ["releaseDate"],
        message: "Ingresá una fecha válida",
      });
      return;
    }

    if (data.releaseDate <= getTodayLocal()) {
      ctx.addIssue({
        code: "custom",
        path: ["releaseDate"],
        message: "La fecha debe ser posterior al día de hoy",
      });
    }
  });

export type GameFormData = z.infer<typeof gameSchema>;
