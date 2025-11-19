// frontend/src/components/HomePage.js
import React from 'react';

const HomePage = () => {
    const styles = {
        container: {
            backgroundImage: 'url("https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")', // Imagen de almacén profesional
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            height: 'calc(100vh - 56px)', // Resta la altura del Navbar
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.7)'
        },
        content: {
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            padding: '40px',
            borderRadius: '10px',
            textAlign: 'center'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <h1 className="display-4 fw-bold">Bienvenido a On Company S.A.</h1>
                <p className="lead">Sistema Integral de Gestión de Inventarios y Ventas</p>
                <hr className="my-4" style={{ borderColor: 'white' }}/>
                <p>Seleccione una opción del menú superior para comenzar.</p>
            </div>
        </div>
    );
};

export default HomePage;