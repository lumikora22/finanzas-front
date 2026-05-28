"use client";
import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import api from "@/lib/api";
import { Save, Wallet, Landmark, Percent } from "lucide-react";

export default function IngresoDrawer({ ingreso, onClose, onRefresh }: any) {
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (ingreso) setFormData({ ...ingreso });
  }, [ingreso]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/ingresos/${ingreso.id}/`, formData);
      onRefresh();
      onClose();
    } catch (err) {
      console.error("Error al actualizar ingreso:", err);
    }
  };

  return (
    <Drawer.Root open={!!ingreso} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Drawer.Content className="bg-slate-900 border-t border-white/10 flex flex-col rounded-t-[32px] h-[85vh] fixed bottom-0 left-0 right-0 z-50 p-6 outline-none">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-slate-800 mb-8" />

          <div className="max-w-md mx-auto w-full overflow-y-auto pb-10">
            <Drawer.Title className="text-2xl font-bold text-white mb-2">
              Editar Ingreso
            </Drawer.Title>
            <Drawer.Description className="text-gray-500 mb-6">
              Ajusta el origen y rendimientos de tu capital.
            </Drawer.Description>

            {formData && (
              <form onSubmit={handleUpdate} className="space-y-6">
                {/* Fuente */}
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase ml-1 tracking-widest">
                    Fuente del dinero
                  </label>
                  <div className="relative mt-1">
                    <input
                      className="w-full bg-slate-800/50 border border-white/5 p-4 rounded-2xl focus:border-blue-500 text-white outline-none pl-12"
                      value={formData.fuente}
                      onChange={(e) =>
                        setFormData({ ...formData, fuente: e.target.value })
                      }
                    />
                    <Wallet
                      className="absolute left-4 top-4 text-gray-500"
                      size={20}
                    />
                  </div>
                </div>

                {/* Institución */}
                <div>
                  <label className="text-[10px] font-black text-blue-400 uppercase ml-1 tracking-widest">
                    ¿Dónde está el dinero?
                  </label>
                  <div className="relative mt-1">
                    <input
                      className="w-full bg-slate-800/50 border border-white/5 p-4 rounded-2xl focus:border-blue-500 text-white outline-none pl-12"
                      placeholder="Ej: Nu, Cetes, Nómina..."
                      value={formData.donde_esta}
                      onChange={(e) =>
                        setFormData({ ...formData, donde_esta: e.target.value })
                      }
                    />
                    <Landmark
                      className="absolute left-4 top-4 text-blue-400/60"
                      size={20}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Monto */}
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase ml-1 tracking-widest">
                      Monto
                    </label>
                    <input
                      type="number"
                      className="w-full bg-slate-800/50 border border-white/5 p-4 rounded-2xl text-white outline-none mt-1"
                      value={formData.monto}
                      onChange={(e) =>
                        setFormData({ ...formData, monto: e.target.value })
                      }
                    />
                  </div>
                  {/* Rendimiento */}
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase ml-1 tracking-widest">
                      Rendimiento %
                    </label>
                    <div className="relative mt-1">
                      <input
                        type="number"
                        className="w-full bg-slate-800/50 border border-white/5 p-4 rounded-2xl text-white outline-none pr-10"
                        value={formData.rendimiento_anual_esperado}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            rendimiento_anual_esperado: e.target.value,
                          })
                        }
                      />
                      <Percent
                        className="absolute right-4 top-4 text-gray-500"
                        size={16}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-blue-500/5 border border-blue-500/10 p-5 rounded-[2rem]">
                  <p className="text-[10px] font-black text-blue-400 uppercase mb-2 tracking-tighter text-center">
                    Impacto Financiero
                  </p>
                  <div className="flex justify-around">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Día</p>
                      <p className="font-bold text-white">
                        ${formData.rendimiento_diario_estimado || "0.00"}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Mes</p>
                      <p className="font-bold text-white">
                        ${formData.rendimiento_mensual_estimado || "0.00"}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black hover:bg-blue-500 transition shadow-xl shadow-blue-600/30 uppercase tracking-widest"
                >
                  Actualizar Capital
                </button>
              </form>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
