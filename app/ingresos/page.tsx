"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { TrendingUp, Wallet, Plus, Trash2, Landmark } from "lucide-react";
import Link from "next/link";
import IngresoDrawer from "@/components/IngresoDrawer";

export default function IngresosPage() {
  const [ingresos, setIngresos] = useState([]);
  const [total, setTotal] = useState(0);
  const [selectedIngreso, setSelectedIngreso] = useState<any>(null);

  useEffect(() => {
    fetchIngresos();
  }, []);

  const fetchIngresos = async () => {
    try {
      const res = await api.get("/ingresos/");
      setIngresos(res.data.results);
      const sum = res.data.results.reduce(
        (acc: number, curr: any) => acc + Number(curr.monto),
        0,
      );
      setTotal(sum);
    } catch (err) {
      console.error("Error cargando ingresos:", err);
    }
  };

  const eliminarIngreso = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Evita abrir el drawer
    if (confirm("¿Estás seguro de eliminar este registro de ingreso?")) {
      try {
        await api.delete(`/ingresos/${id}/`);
        fetchIngresos();
      } catch (err) {
        alert("Error al eliminar");
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 space-y-6">
      {/* Resumen Estilo Glassmorphism */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] flex justify-between items-center shadow-2xl shadow-blue-900/40 border border-white/10 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 bg-white/10 w-40 h-40 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <p className="text-blue-100 text-xs font-black uppercase tracking-[0.2em] opacity-80">
            Capital Total
          </p>
          <h2 className="text-5xl font-black text-white mt-2 tracking-tighter">
            ${total.toLocaleString()}
          </h2>
        </div>
        <div className="bg-black/20 p-5 rounded-3xl backdrop-blur-xl border border-white/10 relative z-10">
          <TrendingUp size={36} className="text-white" />
        </div>
      </div>

      <div className="flex justify-between items-center px-2">
        <h3 className="text-xl font-bold text-white tracking-tight">
          Mis Fuentes
        </h3>
        <Link href="/ingresos/nuevo">
          <button className="bg-blue-600/10 text-blue-400 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition">
            + Nuevo
          </button>
        </Link>
      </div>

      {/* Grid de Ingresos */}
      <div className="grid gap-4">
        {ingresos.map((ing: any) => (
          <div
            key={ing.id}
            onClick={() => setSelectedIngreso(ing)}
            className="group relative bg-slate-900/40 border border-white/5 p-5 rounded-[2rem] hover:bg-slate-800/50 hover:border-blue-500/30 transition-all cursor-pointer"
          >
            {/* Botón Eliminar */}
            <button
              onClick={(e) => eliminarIngreso(e, ing.id)}
              className="absolute top-4 right-4 p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all z-10"
            >
              <Trash2 size={16} />
            </button>

            <div className="flex items-center gap-5">
              <div className="bg-blue-500/10 p-4 rounded-2xl text-blue-400 group-hover:scale-110 transition-transform">
                <Wallet size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white text-lg">{ing.fuente}</h4>
                </div>
                <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">
                  <Landmark size={12} />
                  <span>{ing.donde_esta}</span>
                  <span className="text-slate-700">•</span>
                  <span>{ing.fecha_ingreso}</span>
                </div>
              </div>
              <div className="text-right pr-8">
                <p className="text-2xl font-black text-green-400">
                  ${Number(ing.monto).toLocaleString()}
                </p>
                {ing.rendimiento_anual_esperado > 0 && (
                  <div className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md text-[10px] font-bold mt-1">
                    <TrendingUp size={10} />
                    {ing.rendimiento_anual_esperado}%
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <IngresoDrawer
        ingreso={selectedIngreso}
        onClose={() => setSelectedIngreso(null)}
        onRefresh={fetchIngresos}
      />
    </div>
  );
}
