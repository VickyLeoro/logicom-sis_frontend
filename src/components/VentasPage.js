import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

// URL del backend para obtener productos con stock
const API_INVENTARIO = 'http://localhost:5000/api/inventario/stock-ubicacion';

const VentasPage = () => {
    // --- ESTADO GENERAL ---
    const [productosDisponibles, setProductosDisponibles] = useState([]);
    const [detallesVenta, setDetallesVenta] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- ESTADO PARA AGREGAR PRODUCTO ---
    const [productoSeleccionadoId, setProductoSeleccionadoId] = useState('');
    const [cantidad, setCantidad] = useState(1);

    // --- 1. CARGA DE DATOS (REUTILIZACIÓN DE LA API) ---
    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const response = await axios.get(API_INVENTARIO);
                // Filtramos y mapeamos solo los datos necesarios para la lista desplegable
                const data = response.data.map(p => ({
                    ...p,
                    IdProducto: p.INVENTARIO ? p.INVENTARIO.IdProducto : null, 
                    StockActual: p.INVENTARIO ? p.INVENTARIO.StockActual : 0,
                    // Usamos CodigoProducto como clave si IdProducto no está disponible directamente
                    idKey: p.CodigoProducto 
                })).filter(p => p.StockActual > 0); // Solo productos con stock

                setProductosDisponibles(data);
                setLoading(false);
            } catch (err) {
                console.error("Error al obtener productos:", err);
                setError('Error al conectar con la API de inventario.');
                setLoading(false);
            }
        };

        fetchProductos();
    }, []);

    // --- 2. LÓGICA DE CÁLCULO DE TOTALES ---
    const { subtotal, totalIVA, totalFinal } = useMemo(() => {
        const totalSubtotal = detallesVenta.reduce((acc, item) => acc + item.subtotal, 0);
        // Suponemos IVA del 12% para simplificar
        const totalIva = totalSubtotal * 0.12; 
        const totalFinalCalculado = totalSubtotal + totalIva;
        
        return {
            subtotal: totalSubtotal,
            totalIVA: totalIva,
            totalFinal: totalFinalCalculado
        };
    }, [detallesVenta]);


    // --- 3. LÓGICA DE AÑADIR PRODUCTO AL DETALLE ---
    const agregarProducto = (e) => {
        e.preventDefault();
        
        const producto = productosDisponibles.find(p => p.idKey === productoSeleccionadoId);
        const cantidadNumerica = parseInt(cantidad);
        
        if (!producto || cantidadNumerica <= 0 || cantidadNumerica > producto.StockActual) {
            alert("Error: Producto no seleccionado o cantidad inválida/insuficiente en stock.");
            return;
        }

        const precioUnitario = parseFloat(producto.PrecioProducto);
        const nuevoDetalle = {
            idKey: producto.idKey,
            descripcion: producto.DescripcionProducto,
            cantidad: cantidadNumerica,
            precioUnitario: precioUnitario,
            subtotal: cantidadNumerica * precioUnitario,
        };

        // Evitar duplicados (simplicidad: si ya existe, no se añade)
        if (detallesVenta.some(item => item.idKey === nuevoDetalle.idKey)) {
             alert("Este producto ya fue añadido a la factura.");
             return;
        }

        setDetallesVenta([...detallesVenta, nuevoDetalle]);
        // Limpiar formulario de selección
        setProductoSeleccionadoId('');
        setCantidad(1);
    };

    // --- 4. ACCIÓN FINAL ---
    const generarFactura = () => {
        if (detallesVenta.length === 0) {
            alert("Debe añadir al menos un producto.");
            return;
        }
        // Aquí iría el POST al backend: /api/ventas/facturar (CU 5)
        // La solicitud enviaría: {clienteId: '...', detalles: detallesVenta}
        
        console.log("Datos a enviar para facturación:", {
            clienteId: '123', // ID del cliente simulado
            detallesVenta: detallesVenta,
            total: totalFinal
        });

        alert(`Factura generada con éxito! Total: $${totalFinal.toFixed(2)}`);
        // Opcional: Limpiar estados después de la facturación exitosa
        setDetallesVenta([]);
    };

    // --- LÓGICA DE RENDERIZADO ---
    if (loading) return <div className="container mt-5 text-center"><p>Cargando lista de productos...</p></div>;
    if (error) return <div className="container mt-5"><div className="alert alert-danger">{error}</div></div>;


    return (
        <div className="container mt-5">
            <h2 className="mb-4">Generación de Factura (CU 5)</h2>
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-secondary text-white">
                    Información del Cliente y Venta
                </div>
                <div className="card-body">
                    {/* Placeholder simple para el cliente */}
                    <p><strong>Cliente:</strong> [Nombre Cliente Autocompletado]</p>
                    <p><strong>Vendedor:</strong> Administrador Sistema (ID 1)</p>
                </div>
            </div>

            {/* FORMULARIO PARA AÑADIR PRODUCTO */}
            <div className="card mb-4">
                <div className="card-header bg-info text-white">Añadir Producto</div>
                <div className="card-body">
                    <form onSubmit={agregarProducto}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">Producto</label>
                                {/* LISTA DESPLEGABLE */}
                                <select 
                                    className="form-select" 
                                    value={productoSeleccionadoId} 
                                    onChange={(e) => setProductoSeleccionadoId(e.target.value)}
                                    required
                                >
                                    <option value="">Seleccione un producto...</option>
                                    {productosDisponibles.map(p => (
                                        <option key={p.idKey} value={p.idKey}>
                                            {p.CodigoProducto} - {p.DescripcionProducto} (Stock: {p.StockActual})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label">Cantidad</label>
                                <input 
                                    type="number" 
                                    className="form-control" 
                                    value={cantidad} 
                                    onChange={(e) => setCantidad(e.target.value)}
                                    min="1"
                                    required
                                />
                            </div>
                            <div className="col-md-3 d-flex align-items-end">
                                <button type="submit" className="btn btn-success w-100">
                                    Añadir a Factura
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* DETALLES DE LA FACTURA */}
            <h4 className="mt-5 mb-3">Detalles de Venta</h4>
            <div className="table-responsive">
                <table className="table table-bordered">
                    <thead className="table-light">
                        <tr>
                            <th>Código</th>
                            <th>Descripción</th>
                            <th>Cantidad</th>
                            <th>Precio Unitario</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {detallesVenta.map((item) => (
                            <tr key={item.idKey}>
                                <td>{item.idKey}</td>
                                <td>{item.descripcion}</td>
                                <td>{item.cantidad}</td>
                                <td>${item.precioUnitario.toFixed(2)}</td>
                                <td>${item.subtotal.toFixed(2)}</td>
                            </tr>
                        ))}
                        {detallesVenta.length === 0 && (
                            <tr><td colSpan="5" className="text-center">Aún no hay productos en la factura.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* RESUMEN DE TOTALES */}
            <div className="row justify-content-end mt-4">
                <div className="col-md-5">
                    <table className="table table-sm table-borderless">
                        <tbody>
                            <tr>
                                <th>Subtotal (Neto)</th>
                                <td className="text-end">${subtotal.toFixed(2)}</td>
                            </tr>
                            <tr>
                                <th>IVA (12%)</th>
                                <td className="text-end">${totalIVA.toFixed(2)}</td>
                            </tr>
                            <tr className="table-primary">
                                <th>TOTAL FINAL</th>
                                <td className="text-end"><strong>${totalFinal.toFixed(2)}</strong></td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <button 
                        className="btn btn-primary btn-lg w-100 mt-3" 
                        onClick={generarFactura}
                        disabled={detallesVenta.length === 0}
                    >
                        Procesar y Generar Factura (CU 5)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VentasPage;
