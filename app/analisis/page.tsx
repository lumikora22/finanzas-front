"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ArrowUpCircle, ArrowDownCircle, Scale } from "lucide-react";

export default function ComparacionPage() {
  const [data, setData] = useState({
    ingresos: 0,
    gastos: 0,
    balance: 0,
    categorias: [],
  });

  useEffect(() => {
    api.get("/comparativa/").then((res) => setData(res.data));
  }, []);

  const chartData = [
    { name: "Ingresos", value: data.ingresos, color: "#3b82f6" }, // Azul
    { name: "Gastos", value: data.gastos, color: "#ef4444" }, // Rojo
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <h1 className="text-3xl font-black italic tracking-tighter">
        ANÁLISIS MENSUAL
      </h1>

      {/* Tarjetas de Resumen Rápido */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-white/5 p-6 rounded-3xl">
          <ArrowUpCircle className="text-blue-400 mb-2" />
          <p className="text-gray-500 text-xs font-bold uppercase">Entradas</p>
          <h3 className="text-2xl font-black">
            ${data.ingresos.toLocaleString()}
          </h3>
        </div>
        <div className="bg-slate-900 border border-white/5 p-6 rounded-3xl">
          <ArrowDownCircle className="text-red-400 mb-2" />
          <p className="text-gray-500 text-xs font-bold uppercase">Salidas</p>
          <h3 className="text-2xl font-black">
            ${data.gastos.toLocaleString()}
          </h3>
        </div>
        <div
          className={`p-6 rounded-3xl border ${data.balance >= 0 ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20"}`}
        >
          <Scale
            className={
              data.balance >= 0 ? "text-emerald-400 mb-2" : "text-red-400 mb-2"
            }
          />
          <p className="text-gray-500 text-xs font-bold uppercase">
            Balance Neto
          </p>
          <h3
            className={`text-2xl font-black ${data.balance >= 0 ? "text-emerald-400" : "text-red-400"}`}
          >
            ${data.balance.toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Dona de Comparación */}
        <div className="bg-slate-900/50 p-8 rounded-3xl border border-white/5 min-h-[400px]">
          <h4 className="text-center font-bold mb-4">Distribución del Flujo</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={80}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 bg-blue-500 rounded-full" /> Ingresos
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 bg-red-500 rounded-full" /> Gastos
            </div>
          </div>
        </div>

        {/* Listado de Gastos por Categoría */}
        <div className="bg-slate-900/50 p-8 rounded-3xl border border-white/5">
          <h4 className="font-bold mb-6 italic underline decoration-blue-500">
            ¿A dónde se fue el dinero?
          </h4>
          <div className="space-y-6">
            {data.categorias.map((cat: any, i: number) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{cat.categoria__nombre}</span>
                  <span className="font-bold">
                    ${cat.total.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-400 h-full"
                    style={{ width: `${(cat.total / data.gastos) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
