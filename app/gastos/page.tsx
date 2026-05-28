"use client";
import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import {
  Search,
  CreditCard,
  Tag,
  Wallet,
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  ArrowRight,
  Loader2,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import GastoDrawer from "@/components/GastoDrawer";
import confetti from "canvas-confetti"; // 1. Importa el confeti

export default function GastosPage() {
  // --- ESTADOS ---
  const [tarjetas, setTarjetas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [gastos, setGastos] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageUrl, setNextPageUrl] = useState<string | null>(null);
  const [selectedGasto, setSelectedGasto] = useState<any>(null);

  // --- FILTROS ---
  const [searchQuery, setSearchQuery] = useState("");
  const [idTarjeta, setIdTarjeta] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("pendientes");

  // --- CARGA INICIAL DE CATÁLOGOS ---
  useEffect(() => {
    api
      .get("/metodos-pago/")
      .then((res) => setTarjetas(res.data.results || res.data));
    api
      .get("/categorias/")
      .then((res) => setCategorias(res.data.results || res.data));
  }, []);

  // --- FUNCIÓN DE CARGA DE GASTOS (CON PAGINACIÓN) ---
  const fetchGastos = useCallback(
    async (reset = true) => {
      if (reset) setLoading(true);
      else setLoadingMore(true);

      try {
        let url = reset ? "/gastos/" : nextPageUrl;
        if (!url) return;

        if (reset) {
          const params = new URLSearchParams();
          if (searchQuery) params.append("search", searchQuery);
          if (idTarjeta) params.append("metodo_pago", idTarjeta);
          if (idCategoria) params.append("categoria", idCategoria);
          if (filtroEstado !== "todos")
            params.append(
              "pagado",
              filtroEstado === "pagados" ? "true" : "false",
            );
          if (filtroTipo !== "todos")
            params.append("es_msi", filtroTipo === "msi" ? "true" : "false");
          url += `?${params.toString()}`;
        }

        const res = await api.get(url);
        const newData = res.data.results || res.data;

        setGastos((prev) => (reset ? newData : [...prev, ...newData]));
        setNextPageUrl(res.data.next || null);
      } catch (e) {
        toast.error("Error al cargar datos");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [
      searchQuery,
      idTarjeta,
      idCategoria,
      filtroTipo,
      filtroEstado,
      nextPageUrl,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => fetchGastos(true), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, idTarjeta, idCategoria, filtroTipo, filtroEstado]);

  // --- ACCIONES ---
  const toggleSelect = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleAbonarMSI = async (e: React.MouseEvent, gasto: any) => {
    e.stopPropagation();

    const nuevoMesPagado = gasto.meses_pagados + 1;
    const esUltimoPago = nuevoMesPagado === gasto.meses_totales;

    const promise = api.patch(`/gastos/${gasto.id}/`, {
      meses_pagados: nuevoMesPagado,
    });

    toast.promise(promise, {
      loading: "Registrando abono...",
      success: () => {
        fetchGastos(true);

        // 2. Si es el último pago, ¡Lanzamos confeti!
        if (esUltimoPago) {
          lanzarConfetiExito();
        }

        return esUltimoPago
          ? "¡Felicidades! Gasto liquidado por completo 🎊"
          : "Mes abonado correctamente";
      },
      error: "Error al abonar mes",
    });
  };
  const lanzarConfetiExito = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    const interval: any = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // Lanzar desde los lados
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };
  const handleBorrar = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar gasto?")) return;
    await api.delete(`/gastos/${id}/`);
    toast.success("Eliminado");
    fetchGastos(true);
  };

  // --- LÓGICA DEL BOTÓN LIQUIDAR ---
  const handleLiquidarClick = async () => {
    if (selectedIds.length === 0) return;

    const toastId = toast.loading("Consultando ingresos disponibles...");

    try {
      const res = await api.get("/ingresos/");
      const ingresos = res.data.results || res.data;
      toast.dismiss(toastId);

      if (ingresos.length === 0) {
        toast.error("No tienes ingresos registrados para liquidar.");
        return;
      }

      // Usamos toast.custom con un componente más definido
      toast.custom(
        (t) => (
          <div
            className="bg-slate-900 border border-blue-500/40 p-6 rounded-[2.5rem] shadow-2xl w-[350px] animate-in fade-in zoom-in duration-200"
            style={{ pointerEvents: "auto" }} // Fuerza a que los botones sean clickeables
          >
            <div className="flex flex-col gap-4">
              <header className="flex justify-between items-center">
                <p className="text-white font-black text-[10px] uppercase tracking-tighter">
                  Liquidar {selectedIds.length} ítems
                </p>
                <button
                  onClick={() => toast.dismiss(t)}
                  className="text-gray-500 hover:text-white text-xs"
                >
                  Cerrar
                </button>
              </header>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {ingresos.map((ing: any) => (
                  <button
                    key={ing.id}
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toast.dismiss(t);

                      // Ejecución de la liquidación
                      const promise = api.post("/gastos/liquidar_masivo/", {
                        ids: selectedIds,
                        ingreso_id: ing.id,
                      });

                      toast.promise(promise, {
                        loading: "Procesando pago...",
                        success: () => {
                          setSelectedIds([]);
                          fetchGastos(true);
                          return "Gastos liquidados con éxito";
                        },
                        error: "Error al liquidar",
                      });
                    }}
                    className="w-full p-4 bg-white/5 hover:bg-blue-600 rounded-2xl text-left transition-all group flex flex-col border border-white/5 hover:border-blue-400"
                  >
                    <span className="text-white text-[11px] font-bold group-hover:text-white">
                      {ing.descripcion}
                    </span>
                    <span className="text-blue-400 text-[10px] font-black mt-1 group-hover:text-blue-100">
                      ${Number(ing.monto).toLocaleString()} disponibles
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ),
        {
          duration: Infinity, // Para que no se cierre mientras el usuario elige
          id: "selector-ingresos",
        },
      );
    } catch (e) {
      toast.dismiss(toastId);
      toast.error("Hubo un error al obtener los ingresos");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4 pb-40">
      {/* BUSCADOR */}
      <div className="bg-slate-900 border border-white/5 rounded-2xl flex items-center px-4">
        <Search className="text-gray-500" size={18} />
        <input
          type="text"
          placeholder="Buscar..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent p-5 outline-none text-white text-sm"
        />
      </div>

      {/* FILTROS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <select
          value={idTarjeta}
          onChange={(e) => setIdTarjeta(e.target.value)}
          className="bg-slate-900 border border-white/5 p-3 rounded-xl text-[10px] font-black uppercase text-white outline-none"
        >
          <option value="">Todas las Tarjetas</option>
          {tarjetas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre}
            </option>
          ))}
        </select>

        <select
          value={idCategoria}
          onChange={(e) => setIdCategoria(e.target.value)}
          className="bg-slate-900 border border-white/5 p-3 rounded-xl text-[10px] font-black uppercase text-white outline-none"
        >
          <option value="">Categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="bg-slate-900 border border-white/5 p-3 rounded-xl text-[10px] font-black uppercase text-white outline-none"
        >
          <option value="todos">Tipo: Todos</option>
          <option value="normal">Gasto Normal</option>
          <option value="msi">Solo MSI</option>
        </select>

        <div className="flex bg-slate-900 rounded-xl p-1 border border-white/5">
          {["pendientes", "pagados"].map((est) => (
            <button
              key={est}
              onClick={() => setFiltroEstado(est)}
              className={`flex-1 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                filtroEstado === est ? "bg-white text-black" : "text-gray-500"
              }`}
            >
              {est}
            </button>
          ))}
        </div>
      </div>

      {/* LISTADO */}
      <div className="grid gap-4">
        {gastos.map((g) => (
          <div
            key={g.id}
            onClick={() => setSelectedGasto(g)}
            className={`bg-slate-900/40 border border-white/5 rounded-[2rem] p-6 hover:bg-slate-800/40 transition-all relative group ${g.pagado ? "opacity-50" : ""}`}
          >
            <div className="flex justify-between items-start">
              <div className="flex gap-4">
                <button onClick={(e) => toggleSelect(e, g.id)}>
                  {selectedIds.includes(g.id) ? (
                    <CheckCircle2 className="text-blue-500" />
                  ) : (
                    <Circle className="text-gray-700" />
                  )}
                </button>
                <div>
                  <h4 className="text-white font-bold text-base">
                    {g.descripcion}
                  </h4>
                  <div className="flex gap-2 mt-1">
                    <span className="bg-slate-800 text-gray-400 text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-tighter">
                      {g.metodo_pago_nombre}
                    </span>
                    <span className="bg-blue-500/10 text-blue-400 text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-tighter">
                      {g.categoria_nombre}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-white tracking-tight">
                  ${Number(g.monto_total).toLocaleString()}
                </span>
                {g.es_msi && (
                  <div className="mt-2 flex flex-col items-end gap-2">
                    {/* Información de Dinero MSI */}
                    <div className="w-32">
                      <div className="flex flex-col text-[9px] font-black uppercase tracking-tighter mb-2 gap-0.5">
                        <div className="flex justify-between text-emerald-400">
                          <span>Pagado:</span>
                          <span>
                            $
                            {(
                              (g.monto_total / g.meses_totales) *
                              g.meses_pagados
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                        <div className="flex justify-between text-blue-400">
                          <span>Falta:</span>
                          <span>
                            $
                            {(
                              (g.monto_total / g.meses_totales) *
                              (g.meses_totales - g.meses_pagados)
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Barra de Progreso Visual */}
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
                          style={{
                            width: `${(g.meses_pagados / g.meses_totales) * 100}%`,
                          }}
                        />
                      </div>

                      <p className="text-[7px] text-gray-500 font-bold mt-1 text-right uppercase">
                        {g.meses_pagados} de {g.meses_totales} meses
                      </p>
                    </div>

                    {/* Botón Abonar Cuota */}
                    {!g.pagado && g.meses_pagados < g.meses_totales && (
                      <button
                        onClick={(e) => handleAbonarMSI(e, g)}
                        className="bg-white/5 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 px-3 py-1 rounded-lg text-[8px] font-black uppercase transition-all"
                      >
                        + Abonar Cuota ($
                        {(g.monto_total / g.meses_totales).toLocaleString(
                          undefined,
                          { maximumFractionDigits: 2 },
                        )}
                        )
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={(e) => handleBorrar(e, g.id)}
              className="absolute -top-2 -right-2 bg-red-500 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-white"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* PAGINADOR */}
      {nextPageUrl && (
        <div className="flex justify-center pt-4">
          <button
            onClick={() => fetchGastos(false)}
            disabled={loadingMore}
            className="bg-slate-900 border border-white/10 px-8 py-3 rounded-2xl text-white text-[11px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center gap-2"
          >
            {loadingMore ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              "Ver más gastos"
            )}
          </button>
        </div>
      )}

      {/* BOTÓN FLOTANTE NUEVO GASTO */}
      <Link href="/gastos/nuevo">
        <div className="fixed bottom-8 right-8 bg-blue-600 p-5 rounded-[2rem] text-white shadow-2xl shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all z-50">
          <Plus size={28} strokeWidth={3} />
        </div>
      </Link>

      {/* BOTÓN LIQUIDAR DINÁMICO */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[40] w-[90%] max-w-sm animate-in slide-in-from-bottom-5">
          <button
            onClick={handleLiquidarClick}
            className="w-full bg-blue-600 text-white p-5 rounded-[2rem] shadow-2xl flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <Wallet size={20} />
              <span className="font-black text-xs uppercase tracking-widest">
                Liquidar {selectedIds.length} seleccionados
              </span>
            </div>
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      <GastoDrawer
        gasto={selectedGasto}
        onClose={() => setSelectedGasto(null)}
        onRefresh={() => fetchGastos(true)}
      />
    </div>
  );
}
