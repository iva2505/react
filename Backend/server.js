import express from "express";
import cors from "cors";

// PRIMERO creas la app
const app = express();

// Define el puerto del servidor
const PORT = 3000;

//  Permitir TODOS los orígenes (para desarrollo)
app.use(cors({
  origin: "*"
}));

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta
app.get("/api/mensaje", (req, res) => {
  res.send({ texto: "Hola desde el backend " });
});

// ===============================
// JUEGO: ADIVINA EL NÚMERO
// Número secreto inicial
let numeroSecreto = Math.floor(Math.random() * 100) + 1;
// Reiniciar el juego
app.get("/api/start", (req, res) => {
    numeroSecreto = Math.floor(Math.random() * 100) + 1;
    // Enviamos el número secreto también al frontend para verlo en la consola del navegador
    res.json({ 
        mensaje: "Nuevo juego iniciado. Adivina un número entre 1 y 100.",
        numeroSecreto // ⚠ solo para depuración
    });
});
// Endpoint para adivinar
app.post("/api/guess", (req, res) => {
    const intento = req.body.numero;

    // Validación básica
    if (!intento && intento !== 0) {
        return res.status(400).json({ mensaje: "Debes enviar un número." });
    }
    // Comparación con número secreto
    if (intento < numeroSecreto) {
        res.json({ mensaje: "El número secreto es mayor 🔼" });
    } else if (intento > numeroSecreto) {
        res.json({ mensaje: "El número secreto es menor 🔽" });
    } else {
        res.json({ mensaje: "🎉 ¡Correcto! Adivinaste el número." });
    }
});
//------------------
// ===============================
// JUEGO: ADIVINA EL POKÉMON

let pokemonSecreto = null; // Guardará el Pokémon actual

// Reiniciar el juego Pokémon: obtener Pokémon aleatorio
app.get("/api/pokemon/start", async (req, res) => {
    try {
        // Generar un ID aleatorio de Pokémon (por ejemplo del 1 al 151)
        const id = Math.floor(Math.random() * 151) + 1;

        // Traer datos desde la API
        const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const pokemonData = await pokemonRes.json();

        const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
        const speciesData = await speciesRes.json();

        // Guardar Pokémon secreto
        pokemonSecreto = {
            name: pokemonData.name,
            id: pokemonData.id,
            types: pokemonData.types.map(t => t.type.name),
            height: pokemonData.height,
            weight: pokemonData.weight,
            color: speciesData.color.name,
            moves: pokemonData.moves.slice(0, 5).map(m => m.move.name), // los primeros 5 ataques
            image: pokemonData.sprites.other.dream_world.front_default || pokemonData.sprites.front_default
        };

        // Enviar pistas al frontend
        res.json({
            mensaje: "¡Nuevo Pokémon generado! Adivina su nombre.",
            id: pokemonSecreto.id,
            types: pokemonSecreto.types,
            height: pokemonSecreto.height,
            weight: pokemonSecreto.weight,
            color: pokemonSecreto.color,
            moves: pokemonSecreto.moves
        });

    } catch (error) {
        res.status(500).json({ mensaje: "Error al generar Pokémon", error: error.message });
    }
});

// Endpoint para adivinar
app.post("/api/pokemon/guess", (req, res) => {
    const intento = req.body.nombre?.toLowerCase();

    if (!pokemonSecreto) {
        return res.status(400).json({ mensaje: "No hay Pokémon activo. Reinicia el juego." });
    }

    if (!intento) {
        return res.status(400).json({ mensaje: "Debes enviar un nombre de Pokémon." });
    }

    if (intento === pokemonSecreto.name.toLowerCase()) {
        res.json({ mensaje: `🎉 ¡Correcto! Era ${pokemonSecreto.name}.`, image: pokemonSecreto.image });
    } else {
        res.json({ mensaje: `❌ Incorrecto. El Pokémon era ${pokemonSecreto.name}.`, image: pokemonSecreto.image });
    }

    // Reiniciar el Pokémon secreto después de cada intento (opcional)
    pokemonSecreto = null;
});

// Servidor
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});