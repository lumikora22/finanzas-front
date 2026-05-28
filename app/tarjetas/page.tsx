"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Copy,
  Check,
  CreditCard,
  Wallet,
  ArrowRight,
  Pencil,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import TarjetaDrawer from "@/components/TarjetaDrawer";

export default function TarjetasPage() {
  const [tarjetas, setTarjetas] = useState([]);
  const [selectedTarjeta, setSelectedTarjeta] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const fetchTarjetas = () => {
    api
      .get("/metodos-pago/")
      .then((res) => setTarjetas(res.data.results || res.data));
  };

  useEffect(() => {
    fetchTarjetas();
  }, []);

  const copiarClabe = (e: any, clabe: any, id: any) => {
    e.stopPropagation();
    if (!clabe) return toast.error("No hay CLABE registrada");
    navigator.clipboard.writeText(clabe);
    setCopiedId(id);
    toast.success("CLABE copiada");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const eliminarTarjeta = async (e: any, id: number, nombre: string) => {
    e.stopPropagation();

    toast(`¿Eliminar ${nombre}?`, {
      action: {
        label: "Eliminar",
        onClick: async () => {
          try {
            await api.delete(`/metodos-pago/${id}/`);
            toast.success("Tarjeta eliminada");
            fetchTarjetas();
          } catch (err) {
            toast.error("Error al eliminar");
          }
        },
      },
    });
  };

  const abrirPagoMensualidad = async (e: any, tarjeta: any) => {
    e.stopPropagation();
    const toastId = toast.loading("Cargando ingresos...");

    try {
      const resIngresos = await api.get("/ingresos/");
      const ingresos = resIngresos.data.results || resIngresos.data;
      toast.dismiss(toastId);

      toast.custom(
        (t) => (
          <div
            className="bg-slate-900 border border-indigo-500/50 p-6 rounded-[2.5rem] shadow-2xl w-[350px]"
            // No necesitamos lógica extra para cerrar afuera, Sonner lo hace por defecto
            // pero podemos asegurar que se cierre al elegir:
          >
            <h3 className="text-white font-black text-[10px] uppercase mb-4 tracking-[0.2em] text-center">
              Pagar Mensualidad: {tarjeta.nombre}
            </h3>
            <p className="text-emerald-400 text-center font-black text-lg mb-4 tracking-tighter">
              Total: ${Number(tarjeta.deuda_total).toLocaleString()}
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {ingresos.map((ing: any) => (
                <button
                  key={ing.id}
                  onClick={async () => {
                    // VALIDACIÓN FRONTEND:
                    if (Number(ing.monto) < Number(tarjeta.deuda_total)) {
                      toast.error(`Saldo insuficiente en ${ing.fuente}`);
                      return;
                    }

                    toast.dismiss(t); // Cerrar el custom toast

                    const p = api.post("/gastos/liquidar_masivo/", {
                      metodo_pago_id: tarjeta.id,
                      ingreso_id: ing.id,
                    });

                    toast.promise(p, {
                      loading: "Procesando pago...",
                      success: () => {
                        fetchTarjetas();
                        return `Tarjeta liquidada con ${ing.fuente}`;
                      },
                      error: (err) =>
                        err.response?.data?.error || "Error al liquidar",
                    });
                  }}
                  className="w-full p-4 bg-white/5 hover:bg-indigo-600 rounded-2xl text-left transition-all group flex justify-between items-center"
                >
                  <div>
                    <p className="text-white text-[11px] font-bold">
                      {ing.fuente}
                    </p>
                    <p className="text-indigo-400 group-hover:text-white text-[10px] font-black">
                      Disponible: ${ing.monto}
                    </p>
                  </div>
                  {Number(ing.monto) < Number(tarjeta.deuda_total) && (
                    <AlertCircle size={14} className="text-red-500" />
                  )}
                </button>
              ))}
            </div>
          </div>
        ),
        { duration: Infinity },
      );
    } catch (err) {
      toast.error("Error al conectar con el servidor");
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-32 px-4">
      <header className="flex justify-between items-center mb-12 pt-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter italic text-white uppercase">
            Mis Plásticos
          </h1>
          <p className="text-[10px] text-indigo-500 font-black uppercase tracking-[0.3em]">
            Admin de activos y pasivos
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedTarjeta(null);
            setIsDrawerOpen(true);
          }}
          className="bg-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center hover:scale-110 transition active:scale-95 shadow-lg shadow-indigo-500/30"
        >
          <span className="text-2xl font-bold text-white">+</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {tarjetas.map((t: any) => (
          <div key={t.id} className="group flex flex-col gap-3">
            {/* CUERPO DE LA TARJETA */}
            <div className="relative h-64 rounded-[2.5rem] p-8 overflow-hidden bg-slate-900 border border-white/5 shadow-2xl">
              {/* Efecto de luz */}
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl group-hover:bg-indigo-600/20 transition-all" />

              <div className="relative z-10 h-full flex flex-col justify-between">
                {/* Header Tarjeta */}
                <div className="flex justify-between items-start">
                  <div className="flex gap-4 items-center">
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                      <CreditCard size={20} className="text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                        {t.tipo === "TC" ? "Crédito" : "Débito"}
                      </p>
                      <h3 className="text-xl font-black text-white italic">
                        {t.nombre}
                      </h3>
                    </div>
                  </div>

                  {/* Botones Edición/Eliminación */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTarjeta(t);
                        setIsDrawerOpen(true);
                      }}
                      className="p-2 hover:bg-white/10 rounded-xl transition text-gray-400 hover:text-white"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={(e) => eliminarTarjeta(e, t.id, t.nombre)}
                      className="p-2 hover:bg-red-500/20 rounded-xl transition text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Info Deuda */}
                <div>
                  <p className="text-[9px] text-gray-500 font-black uppercase mb-1">
                    Balance Pendiente
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-4xl font-black tracking-tighter ${Number(t.deuda_total) > 0 ? "text-white" : "text-emerald-500"}`}
                    >
                      ${Number(t.deuda_total || 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                      MXN
                    </span>
                  </div>
                </div>

                {/* Footer Tarjeta: CLABE y Corte */}
                <div className="flex justify-between items-end border-t border-white/5 pt-4">
                  <button
                    onClick={(e) => copiarClabe(e, t.clabe, t.id)}
                    className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl hover:bg-indigo-600/20 transition-all border border-white/5"
                  >
                    <span className="text-[9px] font-mono text-gray-400">
                      {t.clabe ? t.clabe : "AÑADIR CLABE"}
                    </span>
                    {copiedId === t.id ? (
                      <Check size={12} className="text-emerald-500" />
                    ) : (
                      <Copy size={12} className="text-gray-400" />
                    )}
                  </button>
                  <div className="text-right">
                    <p className="text-[8px] text-gray-500 font-black uppercase">
                      Corte
                    </p>
                    <p className="text-xs font-black text-white italic">
                      Día {t.dia_corte}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTÓN DE LIQUIDACIÓN: Ahora fuera de la tarjeta visual para evitar colisiones */}
            {Number(t.deuda_total) > 0 && (
              <button
                onClick={(e) => abrirPagoMensualidad(e, t)}
                className="w-full bg-white/5 hover:bg-indigo-600 border border-white/10 hover:border-indigo-400 py-4 rounded-[1.5rem] flex items-center justify-center gap-3 transition-all active:scale-95 group/btn"
              >
                <Wallet
                  size={16}
                  className="text-indigo-400 group-hover/btn:text-white transition-colors"
                />
                <span className="text-[10px] font-black uppercase tracking-[0.1em] text-white">
                  Liquidar Mensualidad
                </span>
                <ArrowRight
                  size={14}
                  className="text-white/30 group-hover/btn:translate-x-1 transition-all"
                />
              </button>
            )}
          </div>
        ))}
      </div>

      <TarjetaDrawer
        tarjeta={selectedTarjeta}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        onRefresh={fetchTarjetas}
      />
    </div>
  );
}
