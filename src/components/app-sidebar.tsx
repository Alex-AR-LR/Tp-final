"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BoxesIcon,
  ClipboardListIcon,
  CogIcon,
  FileTextIcon,
  HammerIcon,
  HouseIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const secciones = [
  {
    titulo: "General",
    items: [{ titulo: "Inicio", href: "/", icono: HouseIcon }],
  },
  {
    titulo: "Gestión",
    items: [
      { titulo: "Trabajos", href: "/trabajos", icono: ClipboardListIcon },
      { titulo: "Presupuestos", href: "/presupuestos", icono: FileTextIcon },
    ],
  },
  {
    titulo: "Catálogos",
    items: [
      { titulo: "Clientes", href: "/clientes", icono: UsersIcon },
      { titulo: "Materiales", href: "/materiales", icono: BoxesIcon },
      { titulo: "Operaciones", href: "/operaciones", icono: WrenchIcon },
      { titulo: "Máquinas", href: "/maquinas", icono: CogIcon },
    ],
  },
];

export function AppSidebar({ pie }: { pie: React.ReactNode }) {
  // En celular la barra es un panel deslizable: se cierra al elegir una opción.
  const { isMobile, setOpenMobile } = useSidebar();
  const alNavegar = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" onClick={alNavegar}>
                <HammerIcon />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Taller de Tornería</span>
                  <span className="truncate text-xs">Presupuestos</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {/* La ruta actual es un dato de la URL: el menú se muestra enseguida
            y el ítem activo se resalta cuando la ruta está disponible. */}
        <Suspense fallback={<Navegacion ruta={null} alNavegar={alNavegar} />}>
          <NavegacionActiva alNavegar={alNavegar} />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>{pie}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function NavegacionActiva({ alNavegar }: { alNavegar: () => void }) {
  return <Navegacion ruta={usePathname()} alNavegar={alNavegar} />;
}

function Navegacion({ ruta, alNavegar }: { ruta: string | null; alNavegar: () => void }) {
  const activo = (href: string) => ruta !== null && (href === "/" ? ruta === "/" : ruta.startsWith(href));
  return secciones.map((seccion) => (
    <SidebarGroup key={seccion.titulo}>
      <SidebarGroupLabel>{seccion.titulo}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {seccion.items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={activo(item.href)} tooltip={item.titulo}>
                <Link href={item.href} onClick={alNavegar}>
                  <item.icono />
                  <span>{item.titulo}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}
