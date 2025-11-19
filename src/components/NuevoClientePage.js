
// frontend/src/components/NuevoClientePage.js
import React, { useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

const API_CLIENTES_CRUD = 'http://localhost:5000/api/clientes';

const NuevoClientePage = ({ navigateTo }) => {
    const [clienteData, setClienteData] = useState({
        NombreRazonSocial: '',
        CedulaRUC: '',
        DireccionCliente: '',
        TelefonoCliente: '',
        FechaRegistro: new Date().toISOString().slice(0, 10), // Formato YYYY-MM-DD
        IdTipoCliente: 1, // 1: Natural (asumiendo de tu script de inserción)
        IdDistrito: 3, // 3: Región Andina (asumiendo de tu script)
        CondicionCliente: 'ACTIVO',
        // IdUsuario (se obtiene del prop 'auth' si se pasa)
        IdUsuarioUltimaModificacion: 1, // SIMULADO
    });

    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setClienteData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMensaje(null);

        // Validaciones básicas antes de enviar
        if (!clienteData.NombreRazonSocial || !clienteData.CedulaRUC) {
             setMensaje({ type: 'danger', text: 'Nombre/Razón Social y RUC/Cédula son obligatorios.' });
             setLoading(false);
             return;
        }

        try {
            // Nota: Este endpoint POST debe ser creado en el backend (Paso 3)
            const response = await axios.post(API_CLIENTES_CRUD, clienteData);
            
            setMensaje({ type: 'success', text: `Cliente ${response.data.NombreRazonSocial} (ID: ${response.data.IdCliente}) creado con éxito. ¡Redirigiendo!` });
            
            // Redirigir a la página de ventas tras un breve retraso
            setTimeout(() => {
                navigateTo('ventas');
            }, 2000);

        } catch (error) {
            const msgError = error.response?.data?.msg || 'Error al conectar o RUC/Cédula duplicada.';
            setMensaje({ type: 'danger', text: msgError });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <h2 className="mb-4">➕ Registrar Nuevo Cliente</h2>
                    <div className="card shadow-sm">
                        <div className="card-body">
                            {mensaje && (
                                <div className={`alert alert-${mensaje.type}`}>{mensaje.text}</div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3">
                                    {/* Nombre / Razón Social */}
                                    <div className="col-md-6">
                                        <label className="form-label">Nombre/Razón Social</label>
                                        <input type="text" className="form-control" name="NombreRazonSocial" value={clienteData.NombreRazonSocial} onChange={handleChange} required />
                                    </div>
                                    {/* RUC / Cédula */}
                                    <div className="col-md-6">
                                        <label className="form-label">RUC/Cédula</label>
                                        <input type="text" className="form-control" name="CedulaRUC" value={clienteData.CedulaRUC} onChange={handleChange} required />
                                    </div>
                                    {/* Dirección */}
                                    <div className="col-md-6">
                                        <label className="form-label">Dirección</label>
                                        <input type="text" className="form-control" name="DireccionCliente" value={clienteData.DireccionCliente} onChange={handleChange} />
                                    </div>
                                    {/* Teléfono */}
                                    <div className="col-md-6">
                                        <label className="form-label">Teléfono</label>
                                        <input type="text" className="form-control" name="TelefonoCliente" value={clienteData.TelefonoCliente} onChange={handleChange} />
                                    </div>
                                    {/* Botón de Registro */}
                                    <div className="col-12 mt-4">
                                        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                                            {loading ? 'Registrando...' : 'Guardar Cliente'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                    <button className="btn btn-link mt-3" onClick={() => navigateTo('ventas')}>
                        ← Volver a Facturación
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NuevoClientePage;