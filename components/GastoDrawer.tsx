"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  X,
  Save,
  CreditCard,
  Tag,
  Calendar,
  DollarSign,
  ChevronDown,
  Check,
  Hash,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface GastoDrawerProps {
  gasto: any;
  onClose: () => void;
  onRefresh: () => void;
}

export default function GastoDrawer({
  gasto,
  onClose,
  onRefresh,
}: GastoDrawerProps) {
  const [categorias, setCategorias] = useState<any[]>([]);
  const [metodos, setMetodos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  useEffect(() => {
    if (gasto) {
      setEditData({ ...gasto });
      api
        .get("/categorias/")
        .then((res) => setCategorias(res.data.results || res.data));
      api
        .get("/metodos-pago/")
        .then((res) => setMetodos(res.data.results || res.data));
    }
  }, [gasto]);

  if (!gasto || !editData) return null;

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await api.put(`/gastos/${gasto.id}/`, editData);
      toast.success("Gasto actualizado correctamente");
      onRefresh();
      onClose();
    } catch (error) {
      toast.error("Error al actualizar el registro");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex justify-end">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-slate-950 border-l border-white/10 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">
              Editar Registro
            </h2>
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-1 italic">
              Panel de control financiero
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* 1. ESTADO DE PAGO (NUEVO) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setEditData({ ...editData, pagado: false })}
              className={`p-4 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                !editData.pagado
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-500"
                  : "bg-white/5 border-transparent text-gray-500"
              }`}
            >
              <Clock size={16} />
              <span className="text-[10px] font-black uppercase">
                Pendiente
              </span>
            </button>
            <button
              onClick={() => setEditData({ ...editData, pagado: true })}
              className={`p-4 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                editData.pagado
                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-500"
                  : "bg-white/5 border-transparent text-gray-500"
              }`}
            >
              <CheckCircle2 size={16} />
              <span className="text-[10px] font-black uppercase">Pagado</span>
            </button>
          </div>

          {/* 2. DATOS PRINCIPALES */}
          <div className="space-y-4">
            <div className="group">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2 mb-2 block group-focus-within:text-blue-500 transition-colors">
                Descripción del Gasto
              </label>
              <input
                type="text"
                value={editData.descripcion}
                onChange={(e) =>
                  setEditData({ ...editData, descripcion: e.target.value })
                }
                className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl text-white font-bold outline-none focus:border-blue-500 transition-all shadow-inner"
              />
            </div>

            <div className="group">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2 mb-2 block group-focus-within:text-blue-500 transition-colors">
                Monto total de la deuda
              </label>
              <div className="relative">
                <DollarSign
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={20}
                />
                <input
                  type="number"
                  value={editData.monto_total}
                  onChange={(e) =>
                    setEditData({ ...editData, monto_total: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-white/5 p-4 pl-12 rounded-2xl text-3xl font-black text-white outline-none focus:border-blue-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* 3. SELECTORES (TARJETA Y CATEGORIA) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                Método de Pago
              </label>
              <div className="relative">
                <CreditCard
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={16}
                />
                <select
                  value={editData.metodo_pago}
                  onChange={(e) =>
                    setEditData({ ...editData, metodo_pago: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-white/5 p-4 pl-11 rounded-2xl text-xs font-bold text-white outline-none appearance-none focus:border-blue-500 transition-all cursor-pointer"
                >
                  {metodos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none"
                  size={16}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                Categoría
              </label>
              <div className="relative">
                <Tag
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500"
                  size={16}
                />
                <select
                  value={editData.categoria}
                  onChange={(e) =>
                    setEditData({ ...editData, categoria: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-white/5 p-4 pl-11 rounded-2xl text-xs font-bold text-white outline-none appearance-none focus:border-blue-500 transition-all cursor-pointer"
                >
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none"
                  size={16}
                />
              </div>
            </div>
          </div>

          {/* 4. FECHA */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
              Fecha de registro
            </label>
            <div className="relative">
              <Calendar
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                size={16}
              />
              <input
                type="date"
                value={editData.fecha}
                onChange={(e) =>
                  setEditData({ ...editData, fecha: e.target.value })
                }
                className="w-full bg-slate-900 border border-white/5 p-4 pl-11 rounded-2xl text-xs font-bold text-white outline-none focus:border-blue-500 transition-all uppercase"
              />
            </div>
          </div>

          {/* 5. CONFIGURACIÓN MSI AVANZADA */}
          <div className="pt-6 border-t border-white/5 space-y-4">
            <label
              className={`flex items-center justify-between p-5 rounded-3xl border transition-all cursor-pointer ${editData.es_msi ? "bg-purple-600/10 border-purple-500/40" : "bg-white/5 border-transparent"}`}
            >
              <div className="flex gap-4 items-center">
                <div
                  className={`p-3 rounded-xl ${editData.es_msi ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20" : "bg-slate-800 text-gray-500"}`}
                >
                  <CreditCard size={20} />
                </div>
                <div>
                  <span className="text-[11px] font-black text-white uppercase block">
                    Meses Sin Intereses
                  </span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">
                    Diferir este gasto en el tiempo
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={editData.es_msi}
                onChange={(e) =>
                  setEditData({ ...editData, es_msi: e.target.checked })
                }
                className="w-6 h-6 accent-purple-500 cursor-pointer"
              />
            </label>

            {editData.es_msi && (
              <div className="p-6 bg-purple-950/20 rounded-[2rem] border border-purple-500/20 space-y-6 animate-in slide-in-from-top-4">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
                      Progreso de pagos
                    </label>
                    <span className="text-xl font-black text-white">
                      {editData.meses_pagados}{" "}
                      <span className="text-gray-500 text-xs">
                        / {editData.meses_totales}
                      </span>
                    </span>
                  </div>

                  {/* BARRA DE PROGRESO INTERACTIVA */}
                  <input
                    type="range"
                    min="0"
                    max={editData.meses_totales}
                    value={editData.meses_pagados}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        meses_pagados: Number(e.target.value),
                      })
                    }
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5">
                      <p className="text-[8px] text-gray-500 font-black uppercase mb-1">
                        Pago Mensual
                      </p>
                      <p className="text-sm font-bold text-white">
                        $
                        {(
                          editData.monto_total / editData.meses_totales
                        ).toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 text-right">
                      <p className="text-[8px] text-gray-500 font-black uppercase mb-1">
                        Resta por pagar
                      </p>
                      <p className="text-sm font-bold text-purple-400">
                        $
                        {(
                          (editData.monto_total / editData.meses_totales) *
                          (editData.meses_totales - editData.meses_pagados)
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-[9px] font-black text-purple-700 uppercase mb-1 block">
                      Total Meses
                    </label>
                    <input
                      type="number"
                      value={editData.meses_totales}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          meses_totales: Number(e.target.value),
                        })
                      }
                      className="w-full bg-slate-900 border border-purple-500/20 p-3 rounded-xl text-xs font-bold text-white outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-slate-900/50">
          <button
            disabled={loading}
            onClick={handleUpdate}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black uppercase text-[12px] tracking-[0.2em] py-5 rounded-[2rem] flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={20} />
            )}
            {loading ? "Guardando cambios..." : "Actualizar Registro"}
          </button>
        </div>
      </div>
    </div>
  );
}
