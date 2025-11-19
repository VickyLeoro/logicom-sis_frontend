// frontend/src/VentasPage.js
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

// URLs de los Endpoints
const API_INVENTARIO = 'http://localhost:5000/api/inventario/stock-ubicacion';
const API_CLIENTES = 'http://localhost:5000/api/clientes';
const API_VENTAS = 'http://localhost:5000/api/ventas/facturar';

const VentasPage = (props) => {
    // Desestructuramos navigateTo y auth
    const { navigateTo, auth } = props;

    // --- ESTADO GENERAL Y DE DATOS ---
    const [productosDisponibles, setProductosDisponibles] = useState([]);
    const [detallesVenta, setDetallesVenta] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- ESTADOS PARA CLIENTE (SOLUCIÓN FK) ---
    const [clientes, setClientes] = useState([]);
    const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState('');
    const [clienteActual, setClienteActual] = useState(null);
    
    // --- ESTADO PARA AGREGAR PRODUCTO ---
    const [productoSeleccionadoId, setProductoSeleccionadoId] = useState('');
    const [cantidad, setCantidad] = useState(1);
    const [loadingTransaccion, setLoadingTransaccion] = useState(false);

    // --- 1. CARGA DE DATOS INICIALES (PRODUCTOS Y CLIENTES) ---
    useEffect(() => {
        const fetchDatosIniciales = async () => {
            try {
                // Petición de Productos
                const resProductos = await axios.get(API_INVENTARIO);
                const dataProductos = resProductos.data
                    .map(p => ({
                        ...p,
                        IdProducto: p.IdProducto, 
                        StockActual: p.INVENTARIO ? p.INVENTARIO.StockActual : 0,
                        idKey: p.CodigoProducto 
                    })).filter(p => p.StockActual > 0); 
                setProductosDisponibles(dataProductos);

                // Petición de Clientes
                const resClientes = await axios.get(API_CLIENTES);
                setClientes(resClientes.data);
                
                // Si hay clientes, seleccionar el primero por defecto (PARA PRUEBA)
                if (resClientes.data.length > 0) {
                    setClienteSeleccionadoId(resClientes.data[0].IdCliente);
                    setClienteActual(resClientes.data[0]);
                }

                setLoading(false);
            } catch (err) {
                console.error("Error al obtener datos iniciales:", err);
                setError('Error al cargar datos iniciales. Verifique que el Backend esté corriendo y que las tablas CLIENTE e INVENTARIO tengan datos.');
                setLoading(false);
            }
        };

        fetchDatosIniciales();
    }, []);

    // --- MANEJO DE SELECCIÓN DE CLIENTE ---
    const handleClienteChange = (e) => {
        const id = parseInt(e.target.value);
        const cliente = clientes.find(c => c.IdCliente === id);
        setClienteSeleccionadoId(id);
        setClienteActual(cliente);
    };

    // --- LÓGICA DE CÁLCULO DE TOTALES ---
    const { subtotal, totalIVA, totalFinal } = useMemo(() => {
        const totalSubtotal = detallesVenta.reduce((acc, item) => acc + item.subtotal, 0);
        const totalIva = totalSubtotal * 0.12; 
        const totalFinalCalculado = totalSubtotal + totalIva;
        
        return {
            subtotal: totalSubtotal,
            totalIVA: totalIva,
            totalFinal: totalFinalCalculado
        };
    }, [detallesVenta]);


    // --- LÓGICA DE AÑADIR PRODUCTO AL DETALLE ---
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

        if (detallesVenta.some(item => item.idKey === nuevoDetalle.idKey)) {
             alert("Este producto ya fue añadido a la factura.");
             return;
        }

        setDetallesVenta([...detallesVenta, nuevoDetalle]);
        setProductoSeleccionadoId('');
        setCantidad(1);
    };


    // --- FUNCIÓN TRANSACCIONAL (CU 5) ---
    const generarFactura = async () => {
        if (!clienteSeleccionadoId) {
            alert("Error: Debe seleccionar un cliente antes de facturar.");
            return;
        }
        if (detallesVenta.length === 0) {
            alert("Error: Debe añadir al menos un producto.");
            return;
        }

        setLoadingTransaccion(true); 

        // Datos de Trazabilidad
        const ID_USUARIO = auth?.user?.IdUsuario || 1; 
        const ID_VENDEDOR = ID_USUARIO; 

        // Mapear los detalles para el SP
        const detallesParaSP = detallesVenta.map(d => {
            const productoDetalle = productosDisponibles.find(p => p.idKey === d.idKey);
            return {
                IdProducto: productoDetalle.IdProducto, 
                Cantidad: d.cantidad,
                Precio: d.precioUnitario, 
                CodigoProducto: d.idKey,
                idKey: d.idKey 
            };
        });
        
        const dataVenta = {
            IdCliente: clienteSeleccionadoId, // Cliente seleccionado dinámicamente
            IdVendedor: ID_VENDEDOR, 
            IdUsuario: ID_USUARIO,
            NumeroFactura: 'F-' + Date.now(), 
            Subtotal: subtotal.toFixed(2),
            ValorIVA: totalIVA.toFixed(2),
            Total: totalFinal.toFixed(2),
            Detalles: detallesParaSP 
        };
        
        try {
            console.log("JSON enviado:", JSON.stringify(dataVenta, null, 2));
            const response = await axios.post(API_VENTAS, dataVenta);
            
            alert(`✅ Venta Exitosa! Factura ${response.data.IdFactura} generada. Stock actualizado.`);
            setDetallesVenta([]); 
            // Opcional: Recargar productos para ver el stock actualizado inmediatamente
            // fetchDatosIniciales();
        } catch (error) {
            const msgError = error.response?.data?.msg || 'Error de conexión o problema en la transacción (ROLLBACK).';
            alert(`❌ Error al facturar: ${msgError}`);
        } finally {
            setLoadingTransaccion(false); 
        }
    };


    // --- LÓGICA DE RENDERIZADO ---
    if (loading) return <div className="container mt-5 text-center"><p>Cargando lista de productos y clientes...</p></div>;
    if (error) return <div className="container mt-5"><div className="alert alert-danger">{error}</div></div>;


    return (
        <div className="container mt-5">
            <h2 className="mb-4">Generación de Factura (CU 5)</h2>
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-secondary text-white">
                    Información del Cliente y Venta
                </div>
                <div className="card-body row">
                    <div className="col-md-6">
                        <label className="form-label">Seleccionar Cliente</label>
                        <div className="input-group">
                            <select 
                                className="form-select" 
                                value={clienteSeleccionadoId} 
                                onChange={handleClienteChange}
                                required
                            >
                                <option value="">-- Seleccione Cliente --</option>
                                {clientes.map(c => (
                                    <option key={c.IdCliente} value={c.IdCliente}>
                                        {c.NombreRazonSocial} (RUC: {c.CedulaRUC})
                                    </option>
                                ))}
                            </select>
                            <button 
                                className="btn btn-outline-secondary" 
                                type="button" 
                                title="Crear Nuevo Cliente"
                                onClick={() => navigateTo('nuevoCliente')} // NAVEGACIÓN A NUEVA PÁGINA
                            >
                                🔍
                            </button>
                        </div>
                        {clientes.length === 0 && (
                            <p className="text-danger mt-2">¡Advertencia! No hay clientes cargados.</p>
                        )}
                    </div>
                    <div className="col-md-6 pt-4">
                        <p><strong>RUC/Cédula:</strong> {clienteActual?.CedulaRUC || 'N/A'}</p>
                        <p><strong>Vendedor:</strong> {auth?.user?.Nombres || 'N/A'} (ID: {auth?.user?.IdUsuario || '1'})</p>
                    </div>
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
                        disabled={detallesVenta.length === 0 || loadingTransaccion || !clienteSeleccionadoId}
                    >
                     {loadingTransaccion ? 'Procesando Transacción...' : 'Procesar y Generar Factura (CU 5)'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VentasPage;