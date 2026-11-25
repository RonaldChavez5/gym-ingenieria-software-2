package co.edu.unal.gym;

import co.edu.unal.gym.aplicacion.*;
import co.edu.unal.gym.dominio.*;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.*;

/** Pruebas sin dependencias del módulo de acceso, alumnos, ejercicios y rutinas (mismo estilo que ModuloTest). */
public final class PruebasAccesoRutinas {
    private static int pruebas;
    private static final Clock RELOJ = Clock.fixed(Instant.parse("2026-11-24T12:00:00Z"), ZoneOffset.UTC);

    public static void main(String[] args) {
        var memoria = new Memoria();
        var claves = new ClavesFalsas();
        var auth = new ServicioAutenticacion(memoria, claves, u -> new ServicioAutenticacion.Token("t-" + u.id(), RELOJ.instant().plusSeconds(900)), RELOJ);
        var alumnos = new ServicioAlumnos(memoria, RELOJ);
        var ejercicios = new ServicioEjercicios(memoria, memoria);
        var rutinas = new ServicioRutinas(memoria.repositorioRutinas, memoria);

        var coachUsuario = auth.asegurarCoach("Coach", "coach@gym.test", "CoachSeguro1");
        var otroCoachUsuario = auth.asegurarCoach("Otro coach", "otro@gym.test", "CoachSeguro2");
        var coach = new Acceso.Identidad(coachUsuario.id(), Acceso.Rol.COACH);
        var otroCoach = new Acceso.Identidad(otroCoachUsuario.id(), Acceso.Rol.COACH);

        // ---------- Acceso ----------
        var alumnoUsuario = auth.registrarAlumno("Ana Pérez", "  Ana@Correo.Test ", "claveSegura1");
        var alumno = new Acceso.Identidad(alumnoUsuario.id(), Acceso.Rol.ALUMNO);
        prueba("registro público crea alumno con correo normalizado", () -> {
            igual(Acceso.Rol.ALUMNO, alumnoUsuario.rol());
            igual("ana@correo.test", alumnoUsuario.correo());
        });
        prueba("la clave se guarda con hash", () -> verdadero(!alumnoUsuario.hashClave().contains("claveSegura1")));
        prueba("toString no expone el hash", () -> verdadero(!alumnoUsuario.toString().contains(alumnoUsuario.hashClave())));
        prueba("correo duplicado", () -> fallo(Fallo.Codigo.CONFLICTO, () -> auth.registrarAlumno("Otra", "ana@correo.test", "claveSegura1")));
        prueba("clave corta", () -> invalido(() -> auth.registrarAlumno("B", "b@correo.test", "abc1")));
        prueba("clave sin números", () -> invalido(() -> auth.registrarAlumno("B", "b@correo.test", "solamenteLetras")));
        prueba("clave de más de 72 bytes", () -> invalido(() -> auth.registrarAlumno("B", "b@correo.test", "a1".repeat(37))));
        prueba("correo mal formado", () -> invalido(() -> auth.registrarAlumno("B", "sin-arroba", "claveSegura1")));
        prueba("asegurar coach es idempotente", () -> igual(coachUsuario.id(), auth.asegurarCoach("Coach", "COACH@gym.test", "CoachSeguro1").id()));
        prueba("asegurar coach con correo de alumno", () -> {
            try { auth.asegurarCoach("X", "ana@correo.test", "claveSegura1"); throw new AssertionError("Falta rechazo"); }
            catch (IllegalStateException esperado) { }
        });
        prueba("login correcto emite token", () -> {
            var sesion = auth.iniciarSesion("ANA@correo.test", "claveSegura1");
            igual(alumnoUsuario.id(), sesion.usuario().id());
            verdadero(sesion.token().valor().startsWith("t-"));
        });
        prueba("login con clave incorrecta", () -> fallo(Fallo.Codigo.NO_AUTENTICADO, () -> auth.iniciarSesion("ana@correo.test", "otraClave1")));
        prueba("login con correo inexistente también compara hash", () -> {
            int antes = claves.comparaciones;
            fallo(Fallo.Codigo.NO_AUTENTICADO, () -> auth.iniciarSesion("nadie@correo.test", "claveSegura1"));
            igual(antes + 1, claves.comparaciones);
        });
        prueba("login con correo mal formado", () -> fallo(Fallo.Codigo.NO_AUTENTICADO, () -> auth.iniciarSesion("x", "y")));
        prueba("perfil requiere identidad", () -> fallo(Fallo.Codigo.NO_AUTENTICADO, () -> auth.perfil(null)));
        prueba("perfil con rol distinto al almacenado", () -> fallo(Fallo.Codigo.NO_AUTENTICADO, () -> auth.perfil(new Acceso.Identidad(alumnoUsuario.id(), Acceso.Rol.COACH))));

        // ---------- Alumnos ----------
        prueba("alumno no puede asignar", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> alumnos.asignar(alumno, "ana@correo.test")));
        prueba("asignar alumno inexistente", () -> fallo(Fallo.Codigo.NO_ENCONTRADO, () -> alumnos.asignar(coach, "nadie@correo.test")));
        prueba("no se asigna un coach como alumno", () -> fallo(Fallo.Codigo.NO_ENCONTRADO, () -> alumnos.asignar(coach, "otro@gym.test")));
        prueba("coach asigna alumno", () -> verdadero(alumnos.asignar(coach, "ana@correo.test").nueva()));
        prueba("reasignación propia idempotente", () -> verdadero(!alumnos.asignar(coach, "ana@correo.test").nueva()));
        prueba("alumno de otro coach", () -> fallo(Fallo.Codigo.CONFLICTO, () -> alumnos.asignar(otroCoach, "ana@correo.test")));
        prueba("listado de alumnos propio", () -> igual(1, alumnos.listar(coach, 0, 10).size()));
        prueba("listado de alumnos ajeno vacío", () -> igual(0, alumnos.listar(otroCoach, 0, 10).size()));
        prueba("paginación de alumnos", () -> invalido(() -> alumnos.listar(coach, -1, 10)));
        prueba("consulta de alumno no asignado", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> alumnos.consultar(otroCoach, alumnoUsuario.id())));

        // ---------- Ejercicios ----------
        var sentadilla = ejercicios.crear(coach, "Sentadilla", Ejercicio.GrupoMuscular.PIERNAS);
        var remo = ejercicios.crear(coach, "Remo con barra", Ejercicio.GrupoMuscular.ESPALDA);
        var ajeno = ejercicios.crear(otroCoach, "Press banca", Ejercicio.GrupoMuscular.PECHO);
        prueba("alumno no crea ejercicios", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> ejercicios.crear(alumno, "X", Ejercicio.GrupoMuscular.CORE)));
        prueba("nombre de ejercicio vacío", () -> invalido(() -> ejercicios.crear(coach, "   ", Ejercicio.GrupoMuscular.CORE)));
        prueba("catálogo propio", () -> igual(2, ejercicios.listar(coach, 0, 50).size()));
        prueba("coach no consulta ejercicio ajeno", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> ejercicios.consultar(coach, ajeno.id())));
        prueba("alumno no consulta ejercicio fuera de su rutina", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> ejercicios.consultar(alumno, sentadilla.id())));

        // ---------- Rutinas ----------
        var datos = datos(sentadilla.id(), remo.id());
        var rutina = rutinas.crear(coach, alumnoUsuario.id(), datos);
        prueba("crear rutina con versión 0", () -> { igual(0L, rutina.version()); igual(2, rutina.ejercicios().size()); });
        prueba("alumno consulta su rutina", () -> igual(rutina, rutinas.consultar(alumno, rutina.id())));
        prueba("alumno consulta ejercicio de su rutina", () -> igual(sentadilla, ejercicios.consultar(alumno, sentadilla.id())));
        prueba("acceso reporta ejercicio asignado", () -> verdadero(memoria.ejercicioAsignado(alumnoUsuario.id(), remo.id())));
        prueba("identidad ausente", () -> fallo(Fallo.Codigo.NO_AUTENTICADO, () -> rutinas.consultar(null, rutina.id())));
        prueba("alumno no crea rutinas", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.crear(alumno, alumnoUsuario.id(), datos)));
        prueba("coach sin relación no crea", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.crear(otroCoach, alumnoUsuario.id(), datos(ajeno.id()))));
        prueba("ejercicio de otro coach", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.crear(coach, alumnoUsuario.id(), datos(ajeno.id()))));
        prueba("otro coach no consulta", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.consultar(otroCoach, rutina.id())));
        prueba("otro alumno no consulta", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.consultar(new Acceso.Identidad(UUID.randomUUID(), Acceso.Rol.ALUMNO), rutina.id())));
        prueba("mis rutinas", () -> igual(1, rutinas.listarMias(alumno, 0, 10).size()));
        prueba("mis rutinas es exclusivo del alumno", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.listarMias(coach, 0, 10)));
        prueba("coach lista rutinas del alumno", () -> igual(1, rutinas.listar(coach, alumnoUsuario.id(), 0, 10).size()));
        prueba("listado ajeno", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.listar(otroCoach, alumnoUsuario.id(), 0, 10)));
        prueba("límite de página", () -> invalido(() -> rutinas.listar(coach, alumnoUsuario.id(), 0, 51)));
        prueba("alumno no actualiza", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.actualizar(alumno, rutina.id(), 0, datos)));
        prueba("alumno no elimina", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.eliminar(alumno, rutina.id(), 0)));
        prueba("actualizar conserva identidad y aumenta versión", () -> {
            var nueva = rutinas.actualizar(coach, rutina.id(), 0, datos(remo.id()));
            igual(rutina.id(), nueva.id()); igual(alumnoUsuario.id(), nueva.alumnoId()); igual(1L, nueva.version());
            igual(1, nueva.ejercicios().size());
        });
        prueba("actualización obsoleta", () -> fallo(Fallo.Codigo.CONFLICTO, () -> rutinas.actualizar(coach, rutina.id(), 0, datos)));
        prueba("actualizar con ejercicio ajeno", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.actualizar(coach, rutina.id(), 1, datos(ajeno.id()))));
        prueba("carrera al guardar", () -> {
            memoria.rechazarCambio = true;
            try { fallo(Fallo.Codigo.CONFLICTO, () -> rutinas.actualizar(coach, rutina.id(), 1, datos)); }
            finally { memoria.rechazarCambio = false; }
            igual(1L, rutinas.consultar(coach, rutina.id()).version());
        });
        prueba("eliminación obsoleta", () -> fallo(Fallo.Codigo.CONFLICTO, () -> rutinas.eliminar(coach, rutina.id(), 0)));
        prueba("revocación de la relación", () -> {
            alumnos.revocar(coach, alumnoUsuario.id());
            try {
                fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.consultar(alumno, rutina.id()));
                fallo(Fallo.Codigo.PROHIBIDO, () -> rutinas.consultar(coach, rutina.id()));
                igual(0, rutinas.listarMias(alumno, 0, 10).size());
                fallo(Fallo.Codigo.PROHIBIDO, () -> ejercicios.consultar(alumno, remo.id()));
            } finally { alumnos.asignar(coach, "ana@correo.test"); }
        });
        prueba("revocar alumno ajeno", () -> fallo(Fallo.Codigo.PROHIBIDO, () -> alumnos.revocar(otroCoach, alumnoUsuario.id())));
        prueba("borrado y recurso inexistente", () -> {
            rutinas.eliminar(coach, rutina.id(), 1);
            fallo(Fallo.Codigo.NO_ENCONTRADO, () -> rutinas.consultar(alumno, rutina.id()));
        });

        // ---------- Invariantes del agregado ----------
        var coachId = coachUsuario.id();
        var alumnoId = alumnoUsuario.id();
        prueba("rutina sin ejercicios", () -> invalido(() -> new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", "", Set.of(Rutina.Dia.LUNES), List.of(), 0)));
        prueba("rutina sin días", () -> invalido(() -> new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", "", Set.of(), List.of(item(sentadilla.id())), 0)));
        prueba("ejercicio repetido", () -> invalido(() -> new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", "", Set.of(Rutina.Dia.LUNES), List.of(item(sentadilla.id()), item(sentadilla.id())), 0)));
        prueba("identificador de ítem repetido", () -> {
            var i = item(sentadilla.id());
            invalido(() -> new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", "", Set.of(Rutina.Dia.LUNES), List.of(i, new Rutina.EjercicioRutina(i.id(), remo.id(), i.prescripcion(), "")), 0));
        });
        prueba("más de 20 ejercicios", () -> {
            var lista = new ArrayList<Rutina.EjercicioRutina>();
            for (int k = 0; k < 21; k++) lista.add(item(UUID.randomUUID()));
            invalido(() -> new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", "", Set.of(Rutina.Dia.LUNES), lista, 0));
        });
        prueba("series fuera de rango", () -> invalido(() -> new Rutina.Prescripcion(0, 10, 60)));
        prueba("repeticiones fuera de rango", () -> invalido(() -> new Rutina.Prescripcion(3, 101, 60)));
        prueba("descanso fuera de rango", () -> invalido(() -> new Rutina.Prescripcion(3, 10, 601)));
        prueba("coach y alumno iguales", () -> invalido(() -> new Rutina(UUID.randomUUID(), coachId, coachId, "R", "", Set.of(Rutina.Dia.LUNES), List.of(item(sentadilla.id())), 0)));
        prueba("días ordenados y lista inmutable", () -> {
            var r = new Rutina(UUID.randomUUID(), coachId, alumnoId, "R", null, Set.of(Rutina.Dia.VIERNES, Rutina.Dia.LUNES), new ArrayList<>(List.of(item(sentadilla.id()))), 0);
            igual(List.of(Rutina.Dia.LUNES, Rutina.Dia.VIERNES), List.copyOf(r.dias()));
            igual("", r.objetivo());
            try { r.ejercicios().clear(); throw new AssertionError(); } catch (UnsupportedOperationException esperado) { }
        });
        System.out.println(pruebas + " pruebas aprobadas (acceso y rutinas)");
    }

    private static Rutina.EjercicioRutina item(UUID ejercicioId) {
        return new Rutina.EjercicioRutina(UUID.randomUUID(), ejercicioId, new Rutina.Prescripcion(4, 10, 90), "Controlar la bajada");
    }

    private static ServicioRutinas.Datos datos(UUID... ejercicios) {
        var items = Arrays.stream(ejercicios).map(PruebasAccesoRutinas::item).toList();
        return new ServicioRutinas.Datos("Fuerza tren inferior", "Ganar fuerza", Set.of(Rutina.Dia.LUNES, Rutina.Dia.JUEVES), items);
    }

    private static void prueba(String nombre, Runnable cuerpo) {
        try { cuerpo.run(); pruebas++; }
        catch (Throwable error) { throw new AssertionError(nombre, error); }
    }
    private static void igual(Object esperado, Object actual) {
        if (!Objects.equals(esperado, actual)) throw new AssertionError(esperado + " != " + actual);
    }
    private static void verdadero(boolean condicion) {
        if (!condicion) throw new AssertionError("Se esperaba verdadero");
    }
    private static void fallo(Fallo.Codigo codigo, Runnable cuerpo) {
        try { cuerpo.run(); throw new AssertionError("Falta rechazo " + codigo); }
        catch (Fallo error) { igual(codigo, error.codigo()); }
    }
    private static void invalido(Runnable cuerpo) {
        try { cuerpo.run(); throw new AssertionError("Falta validación"); }
        catch (IllegalArgumentException esperado) { }
    }

    private static final class ClavesFalsas implements ServicioAutenticacion.Claves {
        int comparaciones;
        public String cifrar(String clave) { return "hash:" + new StringBuilder(clave).reverse(); }
        public boolean coincide(String clave, String hash) { comparaciones++; return cifrar(clave).equals(hash); }
    }

    /** Persistencia y acceso en memoria; replica las garantías que deben cumplir los adaptadores JDBC. */
    private static final class Memoria implements ServicioAutenticacion.Usuarios, ServicioAlumnos.Repositorio,
            ServicioEjercicios.Repositorio, Acceso {
        final Map<UUID, Usuario> usuarios = new HashMap<>();
        final Map<UUID, Asignacion> asignaciones = new HashMap<>();
        final Map<UUID, Ejercicio> catalogo = new HashMap<>();
        final Map<UUID, Rutina> rutinas = new HashMap<>();
        boolean rechazarCambio;

        public Optional<Usuario> porId(UUID id) { return Optional.ofNullable(usuarios.get(id)); }
        public Optional<Usuario> porCorreo(String correo) { return usuarios.values().stream().filter(u -> u.correo().equals(correo)).findFirst(); }
        public boolean insertar(Usuario u) {
            if (porCorreo(u.correo()).isPresent()) return false;
            return usuarios.putIfAbsent(u.id(), u) == null;
        }
        public Optional<Asignacion> asignacionDe(UUID alumnoId) { return Optional.ofNullable(asignaciones.get(alumnoId)); }
        public boolean asignar(Asignacion a) { return asignaciones.putIfAbsent(a.alumnoId(), a) == null; }
        public boolean revocar(UUID alumnoId, UUID coachId) {
            var a = asignaciones.get(alumnoId);
            return a != null && a.coachId().equals(coachId) && asignaciones.remove(alumnoId, a);
        }
        public List<ServicioAlumnos.AlumnoAsignado> alumnosDe(UUID coachId, int offset, int limite) {
            return asignaciones.values().stream().filter(a -> a.coachId().equals(coachId))
                    .map(a -> vista(a)).sorted(Comparator.comparing(ServicioAlumnos.AlumnoAsignado::id))
                    .skip(offset).limit(limite).toList();
        }
        public Optional<ServicioAlumnos.AlumnoAsignado> alumnoDe(UUID coachId, UUID alumnoId) {
            return asignacionDe(alumnoId).filter(a -> a.coachId().equals(coachId)).map(this::vista);
        }
        private ServicioAlumnos.AlumnoAsignado vista(Asignacion a) {
            var u = usuarios.get(a.alumnoId());
            return new ServicioAlumnos.AlumnoAsignado(u.id(), u.nombre(), u.correo(), a.desde());
        }
        public boolean insertar(Ejercicio e) { return catalogo.putIfAbsent(e.id(), e) == null; }
        public Optional<Ejercicio> buscar(UUID id) { return Optional.ofNullable(catalogo.get(id)); }
        public List<Ejercicio> deCoach(UUID coachId, int offset, int limite) {
            return catalogo.values().stream().filter(e -> e.coachId().equals(coachId))
                    .sorted(Comparator.comparing(Ejercicio::id)).skip(offset).limit(limite).toList();
        }
        /** buscar(UUID) chocaría con el repositorio de ejercicios, por eso las rutinas van en un objeto aparte. */
        final ServicioRutinas.Repositorio repositorioRutinas = new ServicioRutinas.Repositorio() {
            public Optional<Rutina> buscar(UUID id) { return Optional.ofNullable(rutinas.get(id)); }
            public List<Rutina> listar(UUID alumnoId, int offset, int limite) {
                return rutinas.values().stream().filter(r -> r.alumnoId().equals(alumnoId))
                        .sorted(Comparator.comparing(Rutina::id)).skip(offset).limit(limite).toList();
            }
            public boolean insertar(Rutina r) { return rutinas.putIfAbsent(r.id(), r) == null; }
            public boolean reemplazar(Rutina r, long version) {
                var actual = rutinas.get(r.id());
                if (rechazarCambio || actual == null || actual.version() != version) return false;
                return rutinas.replace(r.id(), actual, r);
            }
            public boolean eliminar(UUID id, long version) {
                var actual = rutinas.get(id);
                return actual != null && actual.version() == version && rutinas.remove(id, actual);
            }
        };
        public boolean alumnoAsignado(UUID coachId, UUID alumnoId) {
            var a = asignaciones.get(alumnoId);
            return a != null && a.coachId().equals(coachId);
        }
        public boolean ejercicioDelCoach(UUID coachId, UUID ejercicioId) {
            var e = catalogo.get(ejercicioId);
            return e != null && e.coachId().equals(coachId);
        }
        public boolean ejercicioAsignado(UUID alumnoId, UUID ejercicioId) {
            return rutinas.values().stream().anyMatch(r -> r.alumnoId().equals(alumnoId)
                    && alumnoAsignado(r.coachId(), alumnoId) && r.incluye(ejercicioId));
        }
    }
}
