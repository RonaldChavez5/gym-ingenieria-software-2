package co.edu.unal.gym;

import org.junit.jupiter.api.Test;

/** Ejecuta con Maven las pruebas sin dependencias de ambos módulos (también corren con backend/probar.sh). */
class ModulosSinFrameworkTest {

    @Test
    void alimentacionYContenido() {
        ModuloTest.main(new String[0]);
    }

    @Test
    void accesoAlumnosYRutinas() {
        PruebasAccesoRutinas.main(new String[0]);
    }
}
