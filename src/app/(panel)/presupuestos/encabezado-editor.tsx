import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Encabezado } from "@/components/encabezado";

/** Migas de pan + encabezado del editor de presupuestos (nuevo y editar). */
export function EncabezadoEditor({
  titulo,
  trabajo,
}: {
  titulo: string;
  trabajo: { id: number; descripcion: string; cliente: { nombre: string } };
}) {
  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/trabajos">Trabajos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/trabajos/${trabajo.id}`}>Trabajo #{trabajo.id}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{titulo}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Encabezado titulo={titulo} descripcion={`${trabajo.cliente.nombre} — ${trabajo.descripcion}`} />
    </>
  );
}
