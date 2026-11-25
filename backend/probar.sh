#!/usr/bin/env sh
# Pruebas rápidas sin Maven: dominio y aplicación no dependen de Spring.
# La suite completa (incluye pruebas HTTP) se ejecuta con: mvn test
set -eu
cd "$(dirname "$0")"
mkdir -p build/classes
{
  find src/main/java/co/edu/unal/gym/dominio src/main/java/co/edu/unal/gym/aplicacion -name '*.java'
  echo src/test/java/co/edu/unal/gym/ModuloTest.java
  echo src/test/java/co/edu/unal/gym/PruebasAccesoRutinas.java
} > build/fuentes.txt
javac --release 17 -encoding UTF-8 -d build/classes @build/fuentes.txt
java -cp build/classes co.edu.unal.gym.ModuloTest
java -cp build/classes co.edu.unal.gym.PruebasAccesoRutinas
