
import Navbar from "./components/navbar/navbar";
import Home from "./pages/home/home";
import Footer from "./components/footer/footer";
import Productos from "./pages/productos/Productos";
import { Routes, Route } from "react-router-dom";
import DetalleProducto from "./pages/detalleProducto/DetalleProducto";
import ScrollToHash from "./components/scroll/ScrollToHash";
import { useEffect } from 'react';
import { supabase } from './lib/supabase';

function App() {
  useEffect(() => {
    async function probarConexion() {
        const { data, error } = await supabase
            .from('productos')
            .select('*')
            .eq('activo', true);

        if (error) {
            console.error('Error:', error);
        } else {
            console.log('Productos:', data);
            console.log('Cantidad:', data.length);
        }
    }

    probarConexion();
}, []);
  return (
    <>
      <ScrollToHash />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route
          path="/productos/:id"
          element={<DetalleProducto />}
      />
      </Routes>

      <Footer />
    </>
  );
  
}

export default App;
