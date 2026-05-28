"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function NuevaTarjeta() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: "",
    tipo: "TD",
    limite_credito: 0,
    dia_corte: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/metodos-pago/", formData);
      router.push("/tarjetas");
    } catch (error) {
      alert("Error al crear la tarjeta");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 p-8 rounded-2xl border border-white/10">
      <h1 className="text-2xl font-bold mb-6">Agregar Tarjeta</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Nombre (ej: BBVA Oro)
          </label>
          <input
            type="text"
            className="w-full bg-slate-800 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) =>
              setFormData({ ...formData, nombre: e.target.value })
            }
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Tipo</label>
          <select
            className="w-full bg-slate-800 p-3 rounded-lg outline-none"
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
          >
            <option value="TD">Débito / Efectivo</option>
            <option value="TC">Crédito</option>
          </select>
        </div>
        {formData.tipo === "TC" && (
          <>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Límite de Crédito
              </label>
              <input
                type="number"
                className="w-full bg-slate-800 p-3 rounded-lg outline-none"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    limite_credito: Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Día de Corte
              </label>
              <input
                type="number"
                min="1"
                max="31"
                className="w-full bg-slate-800 p-3 rounded-lg outline-none"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    dia_corte: Number(e.target.value),
                  })
                }
              />
            </div>
          </>
        )}
        <button
          type="submit"
          className="w-full bg-blue-600 py-3 rounded-xl font-bold mt-4 hover:bg-blue-700 transition"
        >
          Guardar Tarjeta
        </button>
      </form>
    </div>
  );
}
