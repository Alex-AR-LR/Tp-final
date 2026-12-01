import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { totalMateriales, totalOperaciones } from "@/lib/calculos";
import type { PresupuestoDetalle } from "@/lib/datos/presupuestos";
import { horas, moneda, numero } from "@/lib/formato";

/**
 * Tablas de materiales y operaciones + total de un presupuesto.
 * Se reutiliza en la vista de detalle y en la vista de impresión.
 * `interno` muestra información solo útil para el taller (máquinas y tiempos de uso).
 */
export function DetallePresupuesto({ p, interno = true }: { p: PresupuestoDetalle; interno?: boolean }) {
  const subMateriales = totalMateriales(p.materiales);
  const subOperaciones = totalOperaciones(p.operaciones);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Materiales</CardTitle>
        </CardHeader>
        <CardContent>
          {p.materiales.length === 0 ? (
            <CardDescription>Este presupuesto no incluye materiales.</CardDescription>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">Cantidad</TableHead>
                  <TableHead className="text-right">Precio unitario</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.materiales.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{m.nombre}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {numero(m.cantidad)} {m.unidadMedida}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{moneda(m.precioUnitario)}</TableCell>
                    <TableCell className="text-right tabular-nums">{moneda(m.subtotal)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Total materiales</TableCell>
                  <TableCell className="text-right tabular-nums">{moneda(subMateriales)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Operaciones</CardTitle>
        </CardHeader>
        <CardContent>
          {p.operaciones.length === 0 ? (
            <CardDescription>Este presupuesto no incluye operaciones.</CardDescription>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Operación</TableHead>
                  {interno && <TableHead>Máquinas</TableHead>}
                  <TableHead className="text-right">Tiempo estimado</TableHead>
                  <TableHead className="text-right">Tarifa</TableHead>
                  <TableHead className="text-right">Costo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.operaciones.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>{o.nombre}</TableCell>
                    {interno && (
                      <TableCell className="whitespace-normal">
                        {o.maquinas.length === 0
                          ? "—"
                          : o.maquinas.map((m) => `${m.nombre} (${horas(m.tiempoUso)})`).join(", ")}
                      </TableCell>
                    )}
                    <TableCell className="text-right tabular-nums">{horas(o.tiempoEstimado)}</TableCell>
                    <TableCell className="text-right tabular-nums">{moneda(o.tarifaHoraAplicada)}/h</TableCell>
                    <TableCell className="text-right tabular-nums">{moneda(o.costoOperacion)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={interno ? 4 : 3}>Total operaciones</TableCell>
                  <TableCell className="text-right tabular-nums">{moneda(subOperaciones)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <span>Materiales</span>
            <span className="tabular-nums">{moneda(subMateriales)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>Operaciones</span>
            <span className="tabular-nums">{moneda(subOperaciones)}</span>
          </div>
          <Separator />
          <div className="flex justify-between gap-4 text-lg font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{moneda(p.total)}</span>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
