package co.edu.unal.gym.aplicacion;

public final class Fallo extends RuntimeException {
    public enum Codigo { NO_AUTENTICADO, PROHIBIDO, NO_ENCONTRADO, CONFLICTO }
    private final Codigo codigo;

    public Fallo(Codigo codigo) {
        super(codigo.name());
        this.codigo = codigo;
    }

    public Codigo codigo() { return codigo; }
}
