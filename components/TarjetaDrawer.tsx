"use client";
import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import { X, Save, Trash2, CreditCard, Hash } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

export default function TarjetaDrawer({
  tarjeta, // Si viene null, es modo "Crear"
  open,
  onOpenChange,
  onRefresh,
}: any) {
  // Estado inicial limpio para nuevas tarjetas
  const initialState = {
    nombre: "",
    tipo: "TC",
    limite_credito: "0",
    dia_corte: 1,
    clabe: "",
  };

  const [editData, setEditData] = useState(initialState);

  useEffect(() => {
    if (tarjeta) {
      setEditData(tarjeta);
    } else {
      setEditData(initialState);
    }
  }, [tarjeta, open]); // Resetea al abrir/cerrar

  const handleSave = async () => {
    const loadingToast = toast.loading(
      tarjeta ? "Actualizando..." : "Creando tarjeta...",
    );
    try {
      if (tarjeta) {
        // Modo Edición
        await api.patch(`/metodos-pago/${tarjeta.id}/`, editData);
        toast.success("Tarjeta actualizada", { id: loadingToast });
      } else {
        // Modo Creación
        await api.post("/metodos-pago/", editData);
        toast.success("Nueva tarjeta creada", { id: loadingToast });
      }
      onRefresh();
      onOpenChange(false);
    } catch (e) {
      toast.error("Error al guardar los datos", { id: loadingToast });
    }
  };

  const handleEliminar = async () => {
    if (confirm(`¿Eliminar "${tarjeta.nombre}"?`)) {
      try {
        await api.delete(`/metodos-pago/${tarjeta.id}/`);
        toast.success("Tarjeta eliminada");
        onRefresh();
        onOpenChange(false);
      } catch (e) {
        toast.error("No se pudo eliminar");
      }
    }
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Drawer.Content className="bg-slate-900 border-t border-white/10 flex flex-col rounded-t-[40px] h-[90vh] mt-24 fixed bottom-0 left-0 right-0 z-50 outline-none">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-700 my-4" />

          <div className="p-8 pt-4 overflow-y-auto max-w-md mx-auto w-full">
            <header className="flex justify-between items-center mb-10">
              <div>
                <Drawer.Title className="text-3xl font-black text-white italic tracking-tighter uppercase">
                  {tarjeta ? "Editar Tarjeta" : "Nueva Tarjeta"}
                </Drawer.Title>
                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">
                  {tarjeta
                    ? "Ajustar parámetros del plástico"
                    : "Registrar nuevo método de pago"}
                </p>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-gray-500 hover:text-white transition"
              >
                <X size={20} />
              </button>
            </header>

            <div className="space-y-6">
              {/* Selector de Tipo (TC o TD) */}
              <div className="flex gap-2 p-1 bg-slate-950 rounded-2xl border border-white/5">
                {[
                  { id: "TC", label: "Crédito" },
                  { id: "TD", label: "Débito" },
                  { id: "EF", label: "Efectivo" },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setEditData({ ...editData, tipo: type.id })}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      editData.tipo === type.id
                        ? "bg-indigo-600 text-white shadow-lg"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              {/* Nombre */}
              <div>
                <label className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] ml-2">
                  Nombre del Banco / Tarjeta
                </label>
                <div className="relative mt-2">
                  <CreditCard
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"
                    size={18}
                  />
                  <input
                    placeholder="Ej: BBVA Platino"
                    className="w-full bg-slate-800 p-4 pl-12 rounded-[1.5rem] outline-none border border-white/5 focus:border-indigo-500 text-white font-bold transition-all"
                    value={editData?.nombre || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, nombre: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* CLABE */}
              <div>
                <label className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] ml-2">
                  Número CLABE (18 dígitos)
                </label>
                <div className="relative mt-2">
                  <Hash
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"
                    size={18}
                  />
                  <input
                    placeholder="0123 4567 8901 2345 67"
                    maxLength={18}
                    className="w-full bg-slate-800 p-4 pl-12 rounded-[1.5rem] outline-none border border-white/5 focus:border-indigo-500 text-white font-mono text-sm transition-all"
                    value={editData?.clabe || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, clabe: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Grid Límite y Corte */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] ml-2">
                    Límite
                  </label>
                  <input
                    type="number"
                    className="w-full bg-slate-800 p-4 rounded-[1.5rem] mt-2 outline-none border border-white/5 focus:border-indigo-500 text-indigo-400 font-black"
                    value={editData?.limite_credito || 0}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        limite_credito: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] ml-2">
                    Día Corte
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    className="w-full bg-slate-800 p-4 rounded-[1.5rem] mt-2 outline-none border border-white/5 focus:border-indigo-500 text-white font-bold"
                    value={editData?.dia_corte || 1}
                    onChange={(e) =>
                      setEditData({ ...editData, dia_corte: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Acciones */}
              <div className="pt-6 space-y-4">
                {tarjeta && (
                  <button
                    onClick={handleEliminar}
                    className="flex items-center justify-center gap-2 w-full text-red-500 text-[10px] font-black uppercase tracking-widest py-3 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 size={14} /> Eliminar Plástico
                  </button>
                )}

                <button
                  onClick={handleSave}
                  className="w-full bg-indigo-600 py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-2xl shadow-indigo-900/40 hover:bg-indigo-500 active:scale-95 transition-all text-white"
                >
                  <Save size={18} />{" "}
                  {tarjeta ? "Guardar Cambios" : "Crear Tarjeta"}
                </button>
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
