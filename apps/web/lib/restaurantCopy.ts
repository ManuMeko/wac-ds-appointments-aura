import { business } from "@/config/business";

/**
 * Etiqueta del panel. Aura y Motorline conservan el texto de siempre.
 * Salvia usa el de restaurante.
 */
export function asRestaurant(standard: string, restaurant: string) {
  return business.theme === "salvia" || business.theme === "barra"
    ? restaurant
    : standard;
}
