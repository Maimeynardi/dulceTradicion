
import { supabase } from "../lib/supabase";

// Convertir rutas en URLs públicas
function formatearProducto(producto) {
    return {
        ...producto,
        imagenes: (producto.imagenes ?? []).map((ruta) =>
            supabase.storage
                .from("productos")
                .getPublicUrl(ruta)
                .data.publicUrl
        )
    };
}

// Obtener productos activos
export async function obtenerProductos() {
    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .eq("activo", true)
        .order("nombre");

    if (error) throw error;

    return data.map(formatearProducto);
}

// Obtener producto individual
export async function obtenerProductoPorId(id) {
    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .eq("id", id)
        .eq("activo", true)
        .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return formatearProducto(data);
}

// Obtener subcategorías
export async function obtenerSubcategorias() {
    const { data, error } = await supabase
        .from("subcategorias")
        .select("*")
        .order("nombre");

    if (error) throw error;

    return data;
}
