// frontend/src/components/Navbar.js (MODIFICADO)

import React from 'react';

// Recibe navigateTo, currentPage, auth y onLogout como props
const Navbar = ({ navigateTo, currentPage, auth, onLogout }) => {
  
  const handleClick = (e, page) => {
    e.preventDefault(); 
    navigateTo(page);
  };

  const isActive = (page) => currentPage === page ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <a className="navbar-brand" href="/" onClick={(e) => handleClick(e, 'home')}>On Company S.A.</a>
        
        {auth.isAuthenticated && ( // Solo muestra el menú si está autenticado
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
                  <a className="nav-link" href="#!" disabled>Reportes</a>
                </li>
              </ul>

              {/* Información del Usuario y Logout */}
              <ul className="navbar-nav">
                  <li className="nav-item me-3">
                      <span className="navbar-text text-white">
                          Bienvenido, <strong>{auth.user?.Nombres || 'Usuario'}</strong>
                      </span>
                  </li>
                  <li className="nav-item">
                      <button className="btn btn-outline-light" onClick={onLogout}>
                          Cerrar Sesión
                      </button>
                  </li>
              </ul>
            </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;