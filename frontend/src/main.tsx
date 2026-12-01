import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { leerConfiguracion } from './config';
import { crearDependencias } from './dependencias';
import './estilos.css';

const raiz = createRoot(document.getElementById('raiz')!);

try {
  const dependencias = crearDependencias(leerConfiguracion());
  raiz.render(
    <StrictMode>
      <App dependencias={dependencias} />
    </StrictMode>,
  );
} catch (error) {
  raiz.render(
    <main className="pantalla-login">
      <div className="tarjeta estado estado-error" role="alert">
        <h1>Configuración incompleta</h1>
        <p>{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </main>,
  );
}
