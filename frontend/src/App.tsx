import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { PantallaMiAlimentacion, PantallaPlanesAlumno } from './alimentacion/PantallasAlimentacion';
import { PantallaAlumnos } from './alumnos/PantallaAlumnos';
import { ProveedorDependencias, type Dependencias } from './dependencias';
import { PantallaLogin } from './sesion/PantallaLogin';
import { RutaProtegida } from './sesion/RutaProtegida';

/** Rutas del cliente. Cada ruta protegida declara el rol que la puede usar. */
export function App({ dependencias }: { dependencias: Dependencias }) {
  return (
    <ProveedorDependencias valor={dependencias}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PantallaLogin />} />
          <Route path="/coach/alumnos" element={<RutaProtegida rol="COACH"><PantallaAlumnos /></RutaProtegida>} />
          <Route path="/coach/alumnos/:alumnoId/planes" element={<RutaProtegida rol="COACH"><PantallaPlanesAlumno /></RutaProtegida>} />
          <Route path="/alumno/alimentacion" element={<RutaProtegida rol="ALUMNO"><PantallaMiAlimentacion /></RutaProtegida>} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </BrowserRouter>
    </ProveedorDependencias>
  );
}

function NoEncontrada() {
  return (
    <main className="pantalla-login">
      <div className="tarjeta">
        <h1>Página no encontrada</h1>
        <Link to="/login">Ir al inicio</Link>
      </div>
    </main>
  );
}

