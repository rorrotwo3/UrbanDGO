import { useState } from 'react';
import Dashboard from './Dashboard';
import CreatePost from './CreatePost';
import BusinessProfile from './BusinessProfile'; // <-- 1. Importamos el Perfil

function App() {
  const [vistaActual, setVistaActual] = useState('dashboard');

  return (
    <>
      {/* Pasamos ambas llaves de navegación al Dashboard */}
      {vistaActual === 'dashboard' && (
        <Dashboard 
          onIrACrear={() => setVistaActual('crear')} 
          onIrAPerfil={() => setVistaActual('perfil')} // <-- 2. Nueva ruta al perfil
        />
      )}

      {/* Vista de Crear Publicación */}
      {vistaActual === 'crear' && (
        <CreatePost onClose={() => setVistaActual('dashboard')} />
      )}

      {/* Vista del Perfil de Negocio */}
      {vistaActual === 'perfil' && (
        <BusinessProfile onClose={() => setVistaActual('dashboard')} /> // <-- 3. Renderizamos el perfil
      )}
    </>
  );
}

export default App;