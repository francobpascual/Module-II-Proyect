
import { z } from "zod";

export const checkoutSchema = z.object({
  cardholderName: z
    .string()
    .trim()
    .min(5, "Ingresá nombre y apellido del titular")
    .refine(
      (value) =>
        value.split(/\s+/).filter((part) => part.length >= 2).length >= 2,
      "Ingresá nombre y apellido completos"
    )
    .max(100, "El nombre es demasiado largo"),

  cardNumber: z
    .string()
    .min(16, "El número de tarjeta debe tener 16 dígitos")
    .max(16, "El número de tarjeta debe tener 16 dígitos")
    .regex(
      /^\d{16}$/,
      "El número de tarjeta debe tener 16 dígitos"
    ),

  expirationDate: z
    .string()
    .min(5, "Ingresá la fecha en formato MM/AA")
    .max(5, "La fecha debe tener 5 caracteres")
    .regex(
      /^(0[1-9]|1[0-2])\/\d{2}$/,
      "Ingresá una fecha válida en formato MM/AA"
    )
    .refine(
      (value): boolean => {
        const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
        if (!match) return false;

        const month = Number(match[1]);
        const year = 2000 + Number(match[2]);
        const now = new Date();

        return (
          year > now.getFullYear() ||
          (year === now.getFullYear() &&
            month >= now.getMonth() + 1)
        );
      },
      "La tarjeta se encuentra vencida"
    ),

  cvv: z
    .string()
    .min(3, "El código de seguridad debe tener 3 dígitos")
    .max(3, "El código de seguridad debe tener 3 dígitos")
    .regex(
      /^\d{3}$/,
      "El código de seguridad debe tener 3 dígitos"
    ),
});

export type CheckoutFormData = z.infer<
  typeof checkoutSchema
>;
