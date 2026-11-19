#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
mkdir -p build/classes
find src/main/java src/test/java -name '*.java' > build/fuentes.txt
javac --release 17 -encoding UTF-8 -d build/classes @build/fuentes.txt
java -cp build/classes co.edu.unal.gym.ModuloTest
