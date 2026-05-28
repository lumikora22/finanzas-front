"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Wallet,
  CreditCard,
  TrendingUp,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard-stats/").then((res) => setData(res.data));
  }, []);

  if (!data)
    return (
      <div className="p-10 text-center animate-pulse">
        Cargando tu libertad financiera...
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* HEADER & QUICK ENTRY */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            HOLA DE NUEVO 👋
          </h1>
          <p className="text-gray-500">
            Aquí está el resumen de tus finanzas hoy.
          </p>
        </div>
        <div className="bg-slate-900 border border-white/10 p-2 rounded-2xl flex items-center w-full md:w-96 shadow-2xl">
          <input
            placeholder="Escribe rápido: 150 cena..."
            className="bg-transparent p-2 px-4 outline-none w-full text-sm"
          />
          <button className="bg-blue-600 p-2 rounded-xl">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* SECCIÓN 1: CARDS DE ESTADO (Glassmorphism) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />
          <TrendingUp className="mb-4 opacity-80" />
          <p className="text-xs uppercase font-bold opacity-70 tracking-widest">
            Ingresos del Mes
          </p>
          <h2 className="text-4xl font-black mt-1">
            ${data.resumen.ingresos.toLocaleString()}
          </h2>
        </div>

        <div className="bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl" />
          <Wallet className="mb-4 text-red-400" />
          <p className="text-xs uppercase font-bold text-gray-500 tracking-widest">
            Gastos Totales
          </p>
          <h2 className="text-4xl font-black mt-1 text-white">
            ${data.resumen.gastos.toLocaleString()}
          </h2>
        </div>

        <div className="bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="bg-emerald-500/20 text-emerald-400 p-2 rounded-xl">
              <AlertCircle size={20} />
            </span>
            <span className="text-[10px] bg-white/5 px-3 py-1 rounded-full text-gray-400 uppercase font-bold">
              Balance
            </span>
          </div>
          <div>
            <h2
              className={`text-4xl font-black ${data.resumen.balance >= 0 ? "text-emerald-400" : "text-red-400"}`}
            >
              ${data.resumen.balance.toLocaleString()}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Disponible para gastar/ahorrar
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: MIS TARJETAS Y MSI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Carrusel de Tarjetas */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg italic uppercase">
              Tarjetas Activas
            </h3>
            <Link
              href="/tarjetas"
              className="text-blue-400 text-xs hover:underline"
            >
              Ver todas
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {data.tarjetas.map((t: any) => (
              <div
                key={t.id}
                className="min-w-[280px] bg-gradient-to-tr from-slate-800 to-slate-900 p-6 rounded-3xl border border-white/10 shadow-lg"
              >
                <div className="flex justify-between mb-8">
                  <CreditCard className="text-white/40" />
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">
                    {t.tipo === "TC" ? "Crédito" : "Débito"}
                  </span>
                </div>
                <p className="text-sm font-medium text-white/80">{t.nombre}</p>
                <p className="text-xl font-black mt-1">•••• 2408</p>
                <div className="mt-4 flex justify-between items-end">
                  <div>
                    <p className="text-[8px] text-gray-500 uppercase">
                      Día de Corte
                    </p>
                    <p className="text-xs font-bold">{t.dia_corte || "--"}</p>
                  </div>
                  <div className="h-2 w-20 bg-slate-700 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notificaciones de MSI y Deudas */}
        <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-8">
          <h3 className="font-bold mb-6 flex items-center gap-2">
            <AlertCircle size={18} className="text-purple-400" /> Recordatorios
            Importantes
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border-l-4 border-purple-500">
              <div>
                <p className="text-sm font-bold">Mensualidades MSI</p>
                <p className="text-xs text-gray-500">Este mes toca apartar</p>
              </div>
              <span className="text-lg font-black text-purple-400">
                ${data.resumen.msi_cuota.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border-l-4 border-emerald-500">
              <div>
                <p className="text-sm font-bold">Préstamos Familiares</p>
                <p className="text-xs text-gray-500">
                  Tienes cobros pendientes
                </p>
              </div>
              <Link
                href="/familiares"
                className="bg-emerald-500/20 text-emerald-400 p-2 rounded-lg hover:bg-emerald-500/30 transition"
              >
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
