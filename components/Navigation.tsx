"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  TrendingUp,
  Settings,
  Users,
  Tag,
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "Gastos", icon: Receipt, path: "/gastos" },
  { name: "Ingresos", icon: TrendingUp, path: "/ingresos" },
  { name: "Mis Tarjetas", icon: CreditCard, path: "/tarjetas" },
];

export default function Navigation() {
  const pathname = usePathname();
  const [notificaciones, setNotificaciones] = useState({
    deudas_familiares: 0,
  });

  useEffect(() => {
    // Consultamos las notificaciones cada vez que cambia la ruta
    api
      .get("/resumen-notificaciones/")
      .then((res) => setNotificaciones(res.data));
  }, [pathname]);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Gastos", icon: Receipt, path: "/gastos" },
    { name: "Ingresos", icon: TrendingUp, path: "/ingresos" },
    { name: "Mis Tarjetas", icon: CreditCard, path: "/tarjetas" },
    {
      name: "Familiares",
      icon: Users,
      path: "/familiares",
      badge: notificaciones.deudas_familiares,
    },
    { name: "Categorías", icon: Tag, path: "/categorias" },
  ];
  return (
    <>
      {/* Sidebar para Escritorio */}
      <nav className="hidden md:flex flex-col w-64 bg-slate-900/50 backdrop-blur-md p-6 border-r border-white/10">
        <h2 className="text-xl font-bold mb-10 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          FinanceFlow
        </h2>
        <div className="space-y-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`relative flex items-center gap-3 p-3 rounded-xl transition ${
                pathname === item.path
                  ? "bg-blue-600 text-white"
                  : "hover:bg-white/5 text-gray-400"
              }`}
            >
              <item.icon size={20} />
              <span className="flex-1">{item.name}</span>

              {/* EL BADGE: El circulito con el número */}
              {(item.badge ?? 0) > 0 && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Navbar inferior para Móvil (Actualizada con Badge) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-lg border-t border-white/10 flex justify-around p-4 z-50">
        {menuItems.map((item) => (
          <Link key={item.path} href={item.path} className="relative">
            <item.icon
              size={24}
              className={
                pathname === item.path ? "text-blue-400" : "text-gray-500"
              }
            />
            {(item.badge ?? 0) > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  );
}
