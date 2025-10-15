import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css'; // Asegura que Bootstrap esté disponible

// URL base de tu API de Node.js/Express
const API_URL = 'http://localhost:5000/api/inventario/stock-ubicacion';

const InventarioPage = () => {
  // Estados para manejar los datos, la carga y los errores
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect se ejecuta una vez al montar el componente para hacer la llamada API
  useEffect(() => {
    // Función asíncrona para obtener los datos del inventario
    const fetchInventario = async () => {
      try {
        const response = await axios.get(API_URL);
        setProductos(response.data);
        setLoading(false);
      } catch (err) {
        // Manejo de errores de conexión o de la API
        console.error("Error al obtener datos:", err);
        setError('Error al cargar datos. Verifica que el Backend esté corriendo en el puerto 5000 y que la conexión a la base de datos sea correcta.');
        setLoading(false);
      }
    };

    fetchInventario();
  }, []); // El array vacío asegura que se ejecute solo al montar el componente

  // --- Lógica de Renderizado Condicional ---

  // 1. Mostrar estado de carga
  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-2">Cargando inventario...</p>
      </div>
    );
  }

  // 2. Mostrar estado de error
  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          <strong>Error de Conexión:</strong> {error}
        </div>
      </div>
    );
  }

  // 3. Mostrar la tabla de datos (CU 6)
  return (
    <div className="container mt-5">
      <h2 className="mb-4">Consulta de Disponibilidad y Ubicación (CU 6)</h2>
      
      {productos.length === 0 ? (
        <div className="alert alert-info">No se encontraron productos en el inventario.</div>
      ) : (
        <table className="table table-striped table-hover shadow-sm">
          <thead className="table-dark">
            <tr>
              <th>Código</th>
              <th>Descripción</th>
              <th>Precio Venta</th>
              <th>Stock Actual</th>
              <th>Punto de Reorden</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => {
              const stock = p.INVENTARIO ? p.INVENTARIO.StockActual : 'N/A';
              const reorden = p.INVENTARIO ? p.INVENTARIO.PuntoReorden : 'N/A';
              const isLowStock = p.INVENTARIO && stock <= reorden;

              return (
                <tr key={p.CodigoProducto}>
                  <td>{p.CodigoProducto}</td>
                  <td>{p.DescripcionProducto}</td>
                  <td>${p.PrecioProducto}</td>
                  <td className={isLowStock ? 'text-danger fw-bold' : ''}>
                    {stock}
                  </td>
                  <td>{reorden}</td>
                  <td>
                    {isLowStock ? (
                      <span className="badge bg-danger">🚨 Mínimo/Reorden</span>
                    ) : (
                      <span className="badge bg-success">Óptimo</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <footer className="mt-5 p-3 bg-light text-center border-top">
        Datos obtenidos de la API (Backend: Node.js/Sequelize).
      </footer>
    </div>
  );
};

export default InventarioPage;
