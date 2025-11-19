// frontend/src/components/VentaFacturacion.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.css';

const VentaFacturacion = () => {
    // Estado del Encabezado de la Factura
    const [facturaData, setFacturaData] = useState({
        IdCliente: 1, // Simulación: Cliente por defecto
        IdVendedor: 1, // Simulación: Vendedor por defecto
        IdUsuario: 1, // Simulación: Usuario logueado
        NumeroFactura: 'F-001-' + Date.now(), // Generación simple de Nro. de Factura
        PorcentajeIVANo0: 0.12, // 12% de IVA
    });

    // Estado de los Detalles (Productos)
    const [detalles, setDetalles] = useState([
        { IdProducto: 1, CodigoProducto: 'ELEC-LAPT001', Cantidad: 1, Precio: 1250.00, IVA: 0.12 },
        { IdProducto: 3, CodigoProducto: 'OFIC-RESM05', Cantidad: 5, Precio: 15.50, IVA: 0.00 },
    ]);

    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState(null);

    // Función para calcular Subtotal, IVA y Total
    const calcularTotales = () => {
        let subtotal = 0;
        let valorIVA = 0;

        detalles.forEach(item => {
            const lineaTotal = item.Cantidad * item.Precio;
            subtotal += lineaTotal;
            valorIVA += lineaTotal * item.IVA;
        });

        const total = subtotal + valorIVA;

        return { subtotal, valorIVA, total };
    };

    const totalesCalculados = calcularTotales();

    // Función para actualizar la cantidad de un producto en los detalles
    const handleCantidadChange = (index, value) => {
        const newDetalles = [...detalles];
        const cantidad = parseInt(value) || 0;
        
        // Simular validación básica de stock aquí (en producción, esto lo hace el SP)
        if (cantidad <= 0) return; 

        newDetalles[index].Cantidad = cantidad;
        setDetalles(newDetalles);
    };

    // Función principal para enviar la venta a la API
    const handleGenerarVenta = async () => {
        setLoading(true);
        setMensaje(null);

        // Estructura final de la data a enviar al Backend
        const dataVenta = {
            ...facturaData,
            Subtotal: totalesCalculados.subtotal.toFixed(2),
            ValorIVA: totalesCalculados.valorIVA.toFixed(2),
            Total: totalesCalculados.total.toFixed(2),
            // Detalles adaptados para el SP (solo campos necesarios)
            Detalles: detalles.map(d => ({
                IdProducto: d.IdProducto,
                Cantidad: d.Cantidad,
                Precio: d.Precio
            }))
        };
        
        try {
            const response = await axios.post('http://localhost:5000/api/ventas/facturar', dataVenta);
            setMensaje({ type: 'success', text: `Factura ${response.data.IdFactura} generada con éxito. Stock actualizado.` });
            setDetalles([]); // Limpiar la lista después de la venta exitosa
            setFacturaData(prev => ({...prev, NumeroFactura: 'F-001-' + Date.now()}));
        } catch (error) {
            const msgError = error.response?.data?.msg || 'Error de conexión o stock insuficiente.';
            setMensaje({ type: 'danger', text: msgError });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <h2 className="text-center mb-4">Módulo de Venta y Facturación (CU 5)</h2>
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-primary text-white">
                    Encabezado de la Factura
                </div>
                <div className="card-body row">
                    <div className="col-md-4">
                        <p><strong>N° Factura:</strong> {facturaData.NumeroFactura}</p>
                    </div>
                    <div className="col-md-4">
                        <p><strong>Cliente ID:</strong> {facturaData.IdCliente} (Simulado)</p>
                    </div>
                    <div className="col-md-4">
                        <p><strong>Vendedor ID:</strong> {facturaData.IdVendedor} (Simulado)</p>
                    </div>
                </div>
            </div>

            <h4 className="mb-3">Detalle de Productos</h4>
            <table className="table table-bordered">
                <thead className="table-secondary">
                    <tr>
                        <th>Cód. Producto</th>
                        <th>Descripción</th>
                        <th>Precio Unit.</th>
                        <th>Cantidad</th>
                        <th>IVA (%)</th>
                        <th>Total Línea</th>
                    </tr>
                </thead>
                <tbody>
                    {detalles.map((item, index) => (
                        <tr key={index}>
                            <td>{item.CodigoProducto}</td>
                            <td>Producto ID: {item.IdProducto}</td>
                            <td>${item.Precio.toFixed(2)}</td>
                            <td>
                                <input
                                    type="number"
                                    min="1"
                                    value={item.Cantidad}
                                    onChange={(e) => handleCantidadChange(index, e.target.value)}
                                    className="form-control form-control-sm"
                                    style={{ width: '80px' }}
                                />
                            </td>
                            <td>{(item.IVA * 100).toFixed(0)}%</td>
                            <td>${(item.Cantidad * item.Precio * (1 + item.IVA)).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="row justify-content-end">
                <div className="col-md-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title">Resumen de Totales</h5>
                            <p>Subtotal: <strong>${totalesCalculados.subtotal.toFixed(2)}</strong></p>
                            <p>Valor IVA ({facturaData.PorcentajeIVANo0 * 100}%): <strong>${totalesCalculados.valorIVA.toFixed(2)}</strong></p>
                            <hr />
                            <h3>Total: <strong>${totalesCalculados.total.toFixed(2)}</strong></h3>
                        </div>
                    </div>
                </div>
            </div>

            {mensaje && (
                <div className={`alert alert-${mensaje.type} mt-3`}>
                    {mensaje.text}
                </div>
            )}
            
            <button
                className="btn btn-success btn-lg mt-4 w-100"
                onClick={handleGenerarVenta}
                disabled={detalles.length === 0 || loading}
            >
                {loading ? 'Procesando...' : '💰 Generar Factura y Descontar Stock'}
            </button>
        </div>
    );
};

export default VentaFacturacion;