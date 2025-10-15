// frontend/src/components/Navbar.js

import React from 'react';

// Recibe navigateTo y currentPage como props
const Navbar = ({ navigateTo, currentPage }) => {
  
  // Función que maneja el click y llama a la función pasada por App.js
  const handleClick = (e, page) => {
    e.preventDefault(); // Evita el comportamiento predeterminado del link
    navigateTo(page);
  };

  // Función auxiliar para aplicar la clase 'active'
  const isActive = (page) => currentPage === page ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <a className="navbar-brand" href="/" onClick={(e) => handleClick(e, 'inventario')}>LogiCom S.A.</a>
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            
            {/* Botón Inventario (CU 6) */}
            <li className="nav-item">
              <a 
                className={`nav-link ${isActive('inventario')}`} 
                href="#inventario"
                onClick={(e) => handleClick(e, 'inventario')}
              >
                Inventario (CU 6)
              </a>
            </li>
            
            {/* Botón Ventas (CU 5) */}
            <li className="nav-item">
              <a 
                className={`nav-link ${isActive('ventas')}`} 
                href="#ventas"
                onClick={(e) => handleClick(e, 'ventas')}
              >
                Ventas (CU 5)
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#!" disabled>Reportes (Próximamente)</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;