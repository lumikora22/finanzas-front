"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  CheckCircle2,
  DollarSign,
  Users,
  Loader2,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import confetti from "canvas-confetti";

export default function DeudasFamiliaresPage() {
  const [deudas, setDeudas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [montosAbono, setMontosAbono] = useState<{ [key: number]: string }>({});

  const fetchDeudas = async () => {
    try {
      const res = await api.get("/gastos/?es_prestamo_familiar=true");
      setDeudas(res.data.results || res.data);
    } catch (e) {
      toast.error("Error al cargar los préstamos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeudas();
  }, []);

  const handleInputChange = (id: number, value: string) => {
    setMontosAbono((prev) => ({ ...prev, [id]: value }));
  };

  const registrarAbono = async (gasto: any) => {
    const monto = montosAbono[gasto.id];

    if (!monto || parseFloat(monto) <= 0) {
      toast.error("Ingresa un monto válido para abonar");
      return;
    }

    if (parseFloat(monto) > gasto.saldo_pendiente_familiar) {
      toast.error("El abono no puede ser mayor al saldo pendiente");
      return;
    }

    const toastId = toast.loading("Registrando pago y generando ingreso...");

    try {
      // 1. Registramos el abono en el préstamo
      await api.post("/abonos-prestamo/", {
        gasto: gasto.id,
        monto_abonado: monto,
        fecha_abono: new Date().toISOString().split("T")[0],
      });

      // 2. Registramos automáticamente el ingreso en tu cuenta
      await api.post("/ingresos/", {
        descripcion: `Abono de préstamo: ${gasto.descripcion}`,
        monto: monto,
        fecha: new Date().toISOString().split("T")[0],
        categoria: gasto.categoria, // O una categoría fija de "Recuperación de Deuda"
      });

      toast.success(`¡Abono de $${monto} registrado!`, { id: toastId });

      // Limpiar input
      setMontosAbono((prev) => ({ ...prev, [gasto.id]: "" }));

      // Verificar si se liquidó por completo
      if (parseFloat(monto) === gasto.saldo_pendiente_familiar) {
        lanzarConfeti();
      }

      fetchDeudas(); // Refrescar datos sin recargar página
    } catch (e) {
      toast.error("Error al procesar el abono", { id: toastId });
    }
  };

  const lanzarConfeti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#10b981", "#34d399", "#ffffff"],
    });
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter italic flex items-center gap-3">
          <Users className="text-emerald-400" size={32} />
          Préstamos Familiares
        </h1>
        <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] mt-2">
          Gestión de cobranza y recuperación de capital
        </p>
      </header>

      <div className="grid gap-6">
        {deudas.length === 0 ? (
          <div className="bg-slate-900/50 border border-dashed border-white/10 p-20 rounded-[2rem] text-center">
            <p className="text-gray-500 font-bold uppercase text-xs">
              No hay préstamos pendientes
            </p>
          </div>
        ) : (
          deudas.map((gasto: any) => {
            const progreso =
              100 - (gasto.saldo_pendiente_familiar / gasto.monto_total) * 100;
            const estaLiquidado = gasto.saldo_pendiente_familiar === 0;

            return (
              <div
                key={gasto.id}
                className={`bg-slate-900/40 border border-white/5 p-8 rounded-[2.5rem] transition-all relative overflow-hidden ${estaLiquidado ? "opacity-50" : "hover:bg-slate-800/40"}`}
              >
                {/* Indicador de Fondo */}
                <div
                  className="absolute bottom-0 left-0 h-1 bg-emerald-500/20 transition-all duration-1000"
                  style={{ width: `${progreso}%` }}
                />

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-white uppercase tracking-tight italic">
                        {gasto.descripcion}
                      </h3>
                      {estaLiquidado && (
                        <CheckCircle2 className="text-emerald-500" size={18} />
                      )}
                    </div>
                    <div className="flex gap-3">
                      <span className="text-[9px] font-black bg-white/5 text-gray-400 px-2 py-1 rounded-lg uppercase">
                        Total: ${Number(gasto.monto_total).toLocaleString()}
                      </span>
                      <span className="text-[9px] font-black bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-lg uppercase">
                        Recuperado: $
                        {Number(
                          gasto.monto_total - gasto.saldo_pendiente_familiar,
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">
                      Saldo por Cobrar
                    </p>
                    <p className="text-3xl font-black text-emerald-400 tracking-tighter">
                      ${Number(gasto.saldo_pendiente_familiar).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Barra de Progreso */}
                <div className="space-y-2 mb-8">
                  <div className="flex justify-between items-end">
                    <p className="text-[8px] font-black text-gray-500 uppercase">
                      Progreso de recuperación
                    </p>
                    <p className="text-[10px] font-black text-emerald-500">
                      {progreso.toFixed(0)}%
                    </p>
                  </div>
                  <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full transition-all duration-1000"
                      style={{ width: `${progreso}%` }}
                    />
                  </div>
                </div>

                {/* Formulario de Abono */}
                {!estaLiquidado && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <DollarSign
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500"
                        size={18}
                      />
                      <input
                        type="number"
                        value={montosAbono[gasto.id] || ""}
                        placeholder="Cantidad recibida..."
                        className="w-full bg-slate-950 border border-white/10 p-4 pl-12 rounded-2xl outline-none text-sm font-bold text-white focus:border-emerald-500/50 transition-all"
                        onChange={(e) =>
                          handleInputChange(gasto.id, e.target.value)
                        }
                      />
                    </div>
                    <button
                      onClick={() => registrarAbono(gasto)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                    >
                      <TrendingUp size={16} /> Registrar Cobro
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Resumen Flotante */}
      <div className="fixed bottom-6 right-6 left-6 md:left-auto md:w-80 bg-emerald-600 p-6 rounded-[2rem] shadow-2xl z-40 animate-in slide-in-from-bottom-10">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-2xl text-white">
            <ArrowUpRight size={24} />
          </div>
          <div>
            <p className="text-[9px] font-black text-emerald-100 uppercase tracking-widest">
              Total por recuperar
            </p>
            <p className="text-2xl font-black text-white">
              $
              {deudas
                .reduce(
                  (acc, curr) => acc + Number(curr.saldo_pendiente_familiar),
                  0,
                )
                .toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
