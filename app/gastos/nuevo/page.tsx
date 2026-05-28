"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  ChevronDown,
  Check,
  CreditCard,
  Tag,
  Calendar,
  DollarSign,
} from "lucide-react";

export default function NuevoGastoDetallado() {
  const router = useRouter();
  const [metodos, setMetodos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);

  // Estado para el valor visual (con comas) y el valor real (número)
  const [displayMonto, setDisplayMonto] = useState("");

  const [formData, setFormData] = useState({
    descripcion: "",
    monto_total: 0,
    metodo_pago: "",
    categoria: "",
    fecha: new Date().toISOString().split("T")[0],
    es_msi: false,
    meses_totales: 1,
    es_prestamo_familiar: false,
  });

  useEffect(() => {
    api
      .get("/metodos-pago/")
      .then((res) => setMetodos(res.data.results || res.data));
    api
      .get("/categorias/")
      .then((res) => setCategorias(res.data.results || res.data));
  }, []);

  // Función para formatear mientras escribes
  const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/,/g, ""); // Quitar comas actuales
    if (!isNaN(Number(value))) {
      setFormData({ ...formData, monto_total: Number(value) });
      // Formatear con comas para la vista
      const partes = value.split(".");
      partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setDisplayMonto(partes.join("."));
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.metodo_pago || !formData.categoria) {
      alert("Por favor selecciona tarjeta y categoría");
      return;
    }
    await api.post("/gastos/", formData);
    router.push("/gastos");
  };

  return (
    <div className="max-w-xl mx-auto mb-20">
      <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
        <header className="mb-8">
          <h1 className="text-3xl font-black  tracking-tighter uppercase text-white">
            Nuevo Gasto
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">
            Detalla tu transacción
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Input Descripción */}
          <div className="relative group">
            <input
              required
              placeholder="¿En qué gastaste?"
              className="w-full bg-slate-800/50 border border-white/5 p-5 rounded-2xl outline-none focus:border-blue-500 focus:bg-slate-800 transition-all text-white placeholder:text-gray-600"
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
            />
          </div>

          {/* Grid Monto y Fecha */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <DollarSign
                className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                size={20}
              />
              <input
                type="text" // Cambiamos a text para manejar las comas manualmente
                placeholder="0.00"
                step="0.01"
                value={displayMonto}
                onChange={handleMontoChange}
                className="w-full bg-slate-800/50 border border-white/5 p-5 pl-12 rounded-2xl outline-none focus:border-blue-500 text-2xl font-black text-white"
              />
            </div>
            <div className="relative">
              <Calendar
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                size={18}
              />
              <input
                type="date"
                value={formData.fecha}
                className="w-full bg-slate-800/50 border border-white/5 p-5 pl-12 rounded-2xl outline-none focus:border-blue-500 text-gray-300 uppercase text-xs font-bold"
                onChange={(e) =>
                  setFormData({ ...formData, fecha: e.target.value })
                }
              />
            </div>
          </div>

          {/* Selectores Estilizados (Custom Selects) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Custom Select Tarjeta */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                Método de Pago
              </label>
              <div className="relative">
                <CreditCard
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />
                <select
                  required
                  className="w-full bg-slate-800/50 border border-white/5 p-5 pl-12 rounded-2xl outline-none appearance-none focus:border-blue-500 text-white text-sm cursor-pointer"
                  onChange={(e) =>
                    setFormData({ ...formData, metodo_pago: e.target.value })
                  }
                >
                  <option value="">Seleccionar...</option>
                  {metodos.map((m: any) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none"
                  size={18}
                />
              </div>
            </div>

            {/* Custom Select Categoría */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                Categoría
              </label>
              <div className="relative">
                <Tag
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />
                <select
                  required
                  className="w-full bg-slate-800/50 border border-white/5 p-5 pl-12 rounded-2xl outline-none appearance-none focus:border-blue-500 text-white text-sm cursor-pointer"
                  onChange={(e) =>
                    setFormData({ ...formData, categoria: e.target.value })
                  }
                >
                  <option value="">Seleccionar...</option>
                  {categorias.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none"
                  size={18}
                />
              </div>
            </div>
          </div>

          {/* Toggles Especiales */}
          <div className="grid grid-cols-1 gap-3">
            <label
              className={`flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${formData.es_msi ? "bg-purple-500/10 border-purple-500/50" : "bg-white/5 border-transparent"}`}
            >
              <div className="flex gap-3 items-center">
                <div
                  className={`p-2 rounded-lg ${formData.es_msi ? "bg-purple-500 text-white" : "bg-slate-800 text-gray-500"}`}
                >
                  <CreditCard size={18} />
                </div>
                <span className="text-sm font-bold text-gray-300">
                  Meses Sin Intereses
                </span>
              </div>
              <input
                type="checkbox"
                className="w-6 h-6 rounded-full accent-purple-500"
                onChange={(e) =>
                  setFormData({ ...formData, es_msi: e.target.checked })
                }
              />
            </label>

            {formData.es_msi && (
              <div className="animate-in fade-in slide-in-from-top-2">
                <input
                  type="number"
                  placeholder="Cantidad de meses"
                  className="w-full bg-purple-500/5 border border-purple-500/20 p-4 rounded-xl outline-none text-purple-200 placeholder:text-purple-900"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meses_totales: Number(e.target.value),
                    })
                  }
                />
              </div>
            )}

            <label
              className={`flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${formData.es_prestamo_familiar ? "bg-emerald-500/10 border-emerald-500/50" : "bg-white/5 border-transparent"}`}
            >
              <div className="flex gap-3 items-center">
                <div
                  className={`p-2 rounded-lg ${formData.es_prestamo_familiar ? "bg-emerald-500 text-white" : "bg-slate-800 text-gray-500"}`}
                >
                  <Check size={18} />
                </div>
                <span className="text-sm font-bold text-gray-300">
                  Préstamo Familiar
                </span>
              </div>
              <input
                type="checkbox"
                className="w-6 h-6 rounded-full accent-emerald-500"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    es_prestamo_familiar: e.target.checked,
                  })
                }
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-2xl font-black text-xl uppercase tracking-tighter shadow-xl shadow-blue-900/40 transition-all active:scale-[0.98]"
          >
            Guardar Transacción
          </button>
        </form>
      </div>
    </div>
  );
}
