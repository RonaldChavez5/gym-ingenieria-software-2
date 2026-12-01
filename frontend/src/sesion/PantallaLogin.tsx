import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useObservable } from '../compartido/vista/Observable';
import { useDependencias } from '../dependencias';
import { LoginViewModel } from './LoginViewModel';
import { rutaInicial } from './SesionAlmacen';

/** Vista del inicio de sesión: solo pinta el estado del LoginViewModel y le entrega los datos del formulario. */
export function PantallaLogin() {
  const { autenticacion, sesion } = useDependencias();
  const [vm] = useState(() => new LoginViewModel(autenticacion, sesion));
  const estado = useObservable(vm);
  const estadoSesion = useObservable(sesion);
  const navegar = useNavigate();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');

  useEffect(() => {
    if (estado.tipo === 'exito') navegar(estado.destino, { replace: true });
  }, [estado, navegar]);

  if (estadoSesion.tipo === 'activa' && estado.tipo !== 'exito') {
    return <Navigate to={rutaInicial(estadoSesion.usuario.rol)} replace />;
  }

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    void vm.iniciarSesion(correo, clave);
  };

  const sesionExpirada = estadoSesion.tipo === 'anonima' && estadoSesion.motivo === 'expirada';
  const enviando = estado.tipo === 'enviando';

  return (
    <main className="pantalla-login">
      <form className="tarjeta formulario" onSubmit={enviar} noValidate>
        <h1>Gym</h1>
        <p className="subtitulo">Inicie sesión para ver sus indicaciones.</p>
        {sesionExpirada && (
          <p className="aviso" role="status">Su sesión expiró. Inicie sesión de nuevo.</p>
        )}
        <label>
          Correo
          <input type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </label>
        <label>
          Clave
          <input type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
        </label>
        {estado.tipo === 'error' && <p className="estado estado-error" role="alert">{estado.mensaje}</p>}
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
    </main>
  );
}
