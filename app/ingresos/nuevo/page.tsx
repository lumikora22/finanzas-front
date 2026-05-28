"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { ArrowLeft, Save, DollarSign, Percent } from "lucide-react";
import Link from "next/link";

export default function NuevoIngreso() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fuente: "",
    monto: "",
    fecha_ingreso: new Date().toISOString().split("T")[0],
    donde_esta: "Efectivo",
    rendimiento_anual_esperado: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/ingresos/", formData);
      router.push("/ingresos");
    } catch (error) {
      alert("Error al registrar el ingreso");
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/ingresos"
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
      >
        <ArrowLeft size={20} /> Volver
      </Link>

      <div className="bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-6">
          <h1 className="text-2xl font-bold text-white">
            Registrar Nuevo Ingreso
          </h1>
          <p className="text-blue-100 text-sm opacity-80">
            Administra tus entradas y rendimientos
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Monto Principal */}
          <div className="flex flex-col items-center justify-center py-4">
            <label className="text-xs font-bold uppercase text-gray-500 mb-2 tracking-widest">
              Monto del Ingreso
            </label>
            <div className="flex items-center text-5xl font-black text-blue-400">
              <span className="mr-2">$</span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="bg-transparent border-none outline-none w-full text-center placeholder:text-blue-900"
                onChange={(e) =>
                  setFormData({ ...formData, monto: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Fuente / Concepto
              </label>
              <input
                type="text"
                placeholder="Ej: Nómina, Venta de laptop, Dividendos"
                className="w-full bg-slate-800 border border-white/5 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                onChange={(e) =>
                  setFormData({ ...formData, fuente: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                ¿A dónde llegó?
              </label>
              <select
                className="w-full bg-slate-800 border border-white/5 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition appearance-none"
                onChange={(e) =>
                  setFormData({ ...formData, donde_esta: e.target.value })
                }
              >
                <option value="Efectivo">Efectivo</option>
                <option value="BBVA">BBVA</option>
                <option value="Cetes">Cetes</option>
                <option value="Nu">Cajita Nu</option>
                <option value="Mercado Pago">Mercado Pago</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Fecha
              </label>
              <input
                type="date"
                value={formData.fecha_ingreso}
                className="w-full bg-slate-800 border border-white/5 p-4 rounded-2xl outline-none text-gray-300"
                onChange={(e) =>
                  setFormData({ ...formData, fecha_ingreso: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Rendimiento Anual (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-slate-800 border border-white/5 p-4 rounded-2xl outline-none pr-12"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      rendimiento_anual_esperado: Number(e.target.value),
                    })
                  }
                />
                <Percent
                  size={18}
                  className="absolute right-4 top-4 text-gray-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-5 rounded-2xl shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3 transition-all active:scale-95"
          >
            <Save size={20} /> Guardar Ingreso
          </button>
        </form>
      </div>
    </div>
  );
}
