// frontend/src/App.js

import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InventarioPage from './components/InventarioPage';
import VentasPage from './components/VentasPage';
import 'bootstrap/dist/css/bootstrap.min.css'; // Asegura la importación de Bootstrap

function App() {
  // 1. Estado para manejar la página actual. 
  // 'inventario' es la página por defecto.
  const [currentPage, setCurrentPage] = useState('inventario'); 

  // 2. Función para cambiar la página (se pasa al Navbar)
  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  // 3. Renderizado Condicional
  const renderPage = () => {
    switch (currentPage) {
      case 'inventario':
        return <InventarioPage />;
      case 'ventas':
        return <VentasPage />;
      default:
        // Por si el estado es inválido, vuelve a inventario
        return <InventarioPage />;
    }
  };

  return (
    <>
      {/* 4. Pasar la función navigateTo y el currentPage al Navbar */}
      <Navbar navigateTo={navigateTo} currentPage={currentPage} />
      
      <div className="container-fluid">
        {renderPage()}
      </div>
    </>
  );
}

export default App;