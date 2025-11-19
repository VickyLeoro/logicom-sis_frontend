
// frontend/src/App.js

import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InventarioPage from './components/InventarioPage';
import VentasPage from './components/VentasPage';
import LoginPage from './components/LoginPage'; 
import NuevoClientePage from './components/NuevoClientePage'; 
import HomePage from './components/HomePage';
import 'bootstrap/dist/css/bootstrap.min.css'; // Asegura la importación de Bootstrap

function App() {
  // 1. ESTADO DE AUTENTICACIÓN: { isAuthenticated: boolean, user: object }
  //const [auth, setAuth] = useState({ isAuthenticated: false, user: null });
  //const [auth, setAuth] = useState({ isAuthenticated: true, user: { IdUsuario: 1, Nombres: 'Victoria L.', Rol: 'Administrador' } // <-- ¡Ajuste de prueba aquí!

  const [auth, setAuth] = useState({ isAuthenticated: false, user: null

  });

  // 2. Estado para manejar la página actual.
  //const [currentPage, setCurrentPage] = useState('inventario');
  const [currentPage, setCurrentPage] = useState('home');

  // 3. Función para cambiar la página (se pasa al Navbar)
  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  // Lógica de Logout
  const handleLogout = () => {
      localStorage.removeItem('auth_token');
      setAuth({ isAuthenticated: false, user: null });
      //navigateTo('inventario'); // O redirigir a Login
      setCurrentPage('home');
  };

  // 3. Renderizado Condicional
  const renderPage = () => {
    // Si no está autenticado, solo muestra el Login
    if (!auth.isAuthenticated) {
        return <LoginPage setAuth={setAuth} navigateTo={navigateTo}/>;
    }
    // Lógica de Permisos (Ejemplo)
    // El CU 5 (Ventas) podría requerir el rol 'Vendedor' o 'Administrador'
    // if (currentPage === 'ventas' && auth.user.Rol !== 'Vendedor') {
    //    return <div className="alert alert-danger">Acceso denegado.</div>;
    // }

    // 2. Si ESTÁ autenticado, muestra la página seleccionada
    switch (currentPage) {
      case 'home':       
        return <HomePage />;
      case 'inventario':
        // Se inyectan los datos de auth para trazabilidad
        return <InventarioPage auth={auth} />; 
      case 'ventas':
        return <VentasPage auth={auth} navigateTo={navigateTo} />;
      case 'nuevoCliente': // <--- NUEVA RUTA DEFINIDA PARA CREACION DE CLIENTES
        return <NuevoClientePage auth={auth} navigateTo={navigateTo} />;
     default:
        return <HomePage />;
    }
  };

  return (
    <>
    {/* Solo mostramos el Navbar si está autenticado */}
      {/* 4. Pasar la función navigateTo y el currentPage al Navbar */}
     {auth.isAuthenticated && 
        <Navbar 
            navigateTo={navigateTo} 
            currentPage={currentPage} 
            auth={auth} // Pasar estado de auth
            onLogout={handleLogout} // Pasar función de logout
        />
      }
      
      {/* El contenedor principal ocupa toda la pantalla o usa fluido según la página */}
     <div className={currentPage === 'home' ? "p-0" : "container-fluid"}>
        {renderPage()}
      </div>
    </>
  );
}

export default App;