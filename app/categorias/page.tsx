"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Drawer } from "vaul";
import { Tag, Plus, X, Save, Trash2, Folder } from "lucide-react";

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState([]);
  const [nombre, setNombre] = useState("");
  const [open, setOpen] = useState(false);

  const fetchCategorias = () => {
    api.get("/categorias/").then((res) => setCategorias(res.data.results));
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  const handleCrear = async () => {
    if (!nombre) return;
    await api.post("/categorias/", { nombre });
    setNombre("");
    setOpen(false);
    fetchCategorias();
  };

  const eliminarCat = async (id: number) => {
    if (
      confirm(
        "¿Eliminar categoría? Los gastos asociados podrían quedar sin categoría.",
      )
    ) {
      await api.delete(`/categorias/${id}/`);
      fetchCategorias();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-black italic tracking-tighter uppercase">
          Categorías
        </h1>
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 p-3 rounded-2xl hover:scale-105 transition shadow-lg shadow-blue-900/40"
        >
          <Plus className="text-white" />
        </button>
      </div>

      {/* Grid de Categorías Estilo Glassmorphism */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {categorias.map((cat: any) => (
          <div
            key={cat.id}
            className="group relative bg-slate-900 border border-white/5 p-6 rounded-[2rem] flex flex-col items-center justify-center gap-3 hover:border-blue-500/50 transition-all"
          >
            <div className="bg-blue-500/10 p-4 rounded-2xl text-blue-400 group-hover:scale-110 transition-transform">
              <Folder size={24} />
            </div>
            <span className="font-bold text-sm tracking-wide uppercase text-gray-200">
              {cat.nombre}
            </span>

            <button
              onClick={() => eliminarCat(cat.id)}
              className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-500 transition"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* VAUL DRAWER PARA CREAR CATEGORÍA */}
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <Drawer.Content className="bg-slate-900 border-t border-white/10 flex flex-col rounded-t-[32px] fixed bottom-0 left-0 right-0 z-50 outline-none">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-700 my-4" />

            <div className="p-8 max-w-md mx-auto w-full">
              <Drawer.Title className="text-xl font-black italic mb-6">
                NUEVA CATEGORÍA
              </Drawer.Title>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] uppercase font-black text-gray-500 tracking-widest">
                    Nombre de la Categoría
                  </label>
                  <input
                    autoFocus
                    placeholder="Ej: Comida, Transporte, Ocio..."
                    className="w-full bg-slate-800 p-4 rounded-2xl mt-2 outline-none border border-white/5 focus:border-blue-500 text-white"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCrear()}
                  />
                </div>

                <button
                  onClick={handleCrear}
                  className="w-full bg-blue-600 py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-blue-900/40 hover:bg-blue-500 transition text-white"
                >
                  <Save size={20} /> CREAR CATEGORÍA
                </button>
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
