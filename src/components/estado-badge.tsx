import { Badge } from "@/components/ui/badge";
import type { Estado } from "@/lib/validaciones";

export const etiquetaEstado: Record<Estado, string> = {
  PENDIENTE: "Pendiente",
  ACEPTADO: "Aceptado",
  RECHAZADO: "Rechazado",
};

const variantePorEstado = {
  PENDIENTE: "secondary",
  ACEPTADO: "default",
  RECHAZADO: "destructive",
} as const satisfies Record<Estado, React.ComponentProps<typeof Badge>["variant"]>;

export function EstadoBadge({ estado }: { estado: Estado }) {
  return <Badge variant={variantePorEstado[estado]}>{etiquetaEstado[estado]}</Badge>;
}
