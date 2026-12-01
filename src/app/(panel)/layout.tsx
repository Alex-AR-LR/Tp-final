import { Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { MenuUsuario } from "@/components/menu-usuario";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { requerirAdmin } from "@/lib/dal";

// El usuario se lee de la sesión (cookie), por eso va dentro de <Suspense>:
// el resto del panel se muestra de inmediato y el pie de la barra se completa después.
async function UsuarioActual() {
  const admin = await requerirAdmin();
  return <MenuUsuario nombre={admin.nombre} email={admin.email} />;
}

export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider>
      <AppSidebar
        pie={
          <Suspense fallback={<Skeleton className="h-12 w-full" />}>
            <UsuarioActual />
          </Suspense>
        }
      />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
          <span className="text-sm text-muted-foreground">Sistema de Gestión de Presupuestos</span>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
