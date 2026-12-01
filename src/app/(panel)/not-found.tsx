import Link from "next/link";
import { SearchXIcon } from "lucide-react";
import { TablaVacia } from "@/components/tabla-vacia";
import { Button } from "@/components/ui/button";

export default function NoEncontrado() {
  return (
    <TablaVacia icono={SearchXIcon} titulo="No encontrado" descripcion="El registro que buscás no existe o fue eliminado.">
      <Button asChild>
        <Link href="/">Volver al inicio</Link>
      </Button>
    </TablaVacia>
  );
}
