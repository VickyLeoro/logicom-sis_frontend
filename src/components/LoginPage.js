// frontend/src/components/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';

const API_LOGIN = 'http://localhost:5000/api/auth/login'; // Endpoint Real

const LoginPage = ({ setAuth, navigateTo }) => {
    const [usuario, setUsuario] = useState('');
    const [contrasenia, setContrasenia] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            // NOTA: EL ENDPOINT DEBE SER CREADO EN EL BACKEND (Reto pendiente)
            const response = await axios.post(API_LOGIN, { usuario, contrasenia });
            
            // Asumiendo que el backend devuelve { token, user: { IdUsuario, Nombres, Rol } }
            const { token, user } = response.data;

            // Guardar token y datos del usuario
            localStorage.setItem('auth_token', token);
            
            // Actualizar el estado de autenticación en App.js
            setAuth({ isAuthenticated: true, user });

           // REDIRIGIR A LA PANTALLA PRINCIPAL
            if(navigateTo) navigateTo('home'); 

        } catch (err) {
            console.error("Error de autenticación:", err);
            // Capturar mensaje del backend o error genérico
            const msg = err.response?.data?.msg || 'Error de conexión con el servidor.';
            setError(msg);
            // setError('Credenciales inválidas o error de conexión.');
            setUsuario('');
            setContrasenia('');
        } finally {
            setLoading(false);
        }
    };

   return (
        <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
            <div className="card shadow-lg p-4" style={{ width: '400px' }}>
                <div className="text-center mb-4">
                    <h2 className="text-primary fw-bold">On Company S.A.</h2>
                    <p className="text-muted">Ingrese sus credenciales</p>
                </div>
                
                {error && <div className="alert alert-danger">{error}</div>}
                
                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">Usuario</label>
                        <input
                            type="text"
                            className="form-control"
                            value={usuario}
                            onChange={(e) => setUsuario(e.target.value)}
                            placeholder="Ej: admin_logicom"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="mb-4">
                        <label className="form-label">Contraseña</label>
                        <input
                            type="password"
                            className="form-control"
                            value={contrasenia}
                            onChange={(e) => setContrasenia(e.target.value)}
                            placeholder="••••••"
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 py-2" disabled={loading}>
                        {loading ? 'Validando...' : 'Iniciar Sesión'}
                    </button>
                </form>
                <div className="text-center mt-3">
                    <small className="text-muted">¿Olvidó su contraseña? Contacte al Depto. de Sistemas.</small>
                </div>
            </div>
        </div>
    );
};
export default LoginPage;