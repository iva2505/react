import { useEffect, useState } from "react";
// Componente principal de la aplicación
function App() {
  // Estado para guardar el mensaje que viene del backend
  const [mensaje, setMensaje] = useState("");

  // Estado del juego (Adivina el Número)
    const [mensajeJuego, setMensajeJuego] = useState("Haz clic en Reiniciar para comenzar");
    const [numero, setNumero] = useState("");
    
  // Hook que se ejecuta una sola vez al cargar el componente
  useEffect(() => {
    // Hace una petición GET al backend
    fetch("/api/mensaje")
      // Convierte la respuesta a JSON
      .then(res => res.json())
      // Guarda el texto de la respuesta en el estado 'mensaje'
      .then(data => setMensaje(data.texto));

  // El array vacío asegura que se ejecute solo al montar el componente
  }, []);

  // Función para reiniciar el juego (Adivina el Número)
    const reiniciarJuego = async () => {
        const res = await fetch("/api/start");
        const data = await res.json();
        console.log("Número secreto (solo consola frontend):", data.numeroSecreto); // Esta línea está comentada por seguridad
        setMensajeJuego(data.mensaje);
        setNumero("");
    };

    // Función para enviar intento (Adivina el Número)
    const enviarIntento = async () => {
        if (!numero) return;
        const res = await fetch("/api/guess", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ numero: Number(numero) }),
        });
        const data = await res.json();
        setMensajeJuego(data.mensaje);

    };
  // Renderiza el contenido en pantalla
   // Render del componente
    return (
        <div style={{ fontFamily: "Arial, sans-serif", padding: "20px", textAlign: "center" }}>
            {/* ---------------- SECCIÓN ADIVINA EL NÚMERO ---------------- */}
            {/* Mensaje backend */}
            <h1 style={{ color: "#2d3436" }}>Frontend conectado</h1>
            <p style={{ fontSize: "1.2rem", color: "#0984e3" }}>{mensaje}</p>
            <hr style={{ margin: "20px 0" }} />
            {/* Sección del juego */}
            <h1>🎲 Juego: Adivina el Número</h1>
            <p style={{ fontSize: "1.2rem", color: "#d63031" }}>{mensajeJuego}</p>

            {/* Input y botones con estilos */}
            <input
                type="number"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="Escribe un número"
                style={{
                    padding: "10px 15px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "2px solid #0984e3",
                    width: "150px",
                    textAlign: "center",
                    marginBottom: "15px"
                }}
            />
            <br />

            <button
                onClick={enviarIntento}
                style={{
                    padding: "10px 20px",
                    marginRight: "10px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#00b894",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "background-color 0.3s"
                }}
                onMouseOver={e => e.target.style.backgroundColor = "#019875"}
                onMouseOut={e => e.target.style.backgroundColor = "#00b894"}
            >
                Intentar
            </button>

            <button
                onClick={reiniciarJuego}
                style={{
                    padding: "10px 20px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#0984e3",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "background-color 0.3s"
                }}
                onMouseOver={e => e.target.style.backgroundColor = "#0652dd"}
                onMouseOut={e => e.target.style.backgroundColor = "#0984e3"}
            >
                Reiniciar Juego
            </button>
                        <PokemonSection />


        </div>
    );

}
function PokemonSection() {
    // Estado del juego
    const [mensajeJuego, setMensajeJuego] = useState("Haz clic en 'Nuevo Pokémon' para comenzar");
    const [nombreIntento, setNombreIntento] = useState("");
    const [pistas, setPistas] = useState(null); // Para guardar id, tipo, color, ataques...
    const [imagenPokemon, setImagenPokemon] = useState(""); // Imagen del Pokémon

    // Función para reiniciar y generar un Pokémon aleatorio
    const reiniciarJuego = async () => {
        try {
            const res = await fetch("/api/pokemon/start");
            const data = await res.json();

            // Guardamos las pistas y mostramos mensaje
            setPistas({
                id: data.id,
                types: data.types,
                height: data.height,
                weight: data.weight,
                color: data.color,
                moves: data.moves
            });
            setImagenPokemon(""); // Limpiar imagen
            setMensajeJuego(data.mensaje);
            setNombreIntento("");

            console.log("Pokémon secreto generado (solo consola):", data);
        } catch (error) {
            setMensajeJuego("Error al generar Pokémon");
            console.error(error);
        }
    };

    // Función para enviar intento de nombre
    const enviarIntento = async () => {
        if (!nombreIntento) return;

        try {
            const res = await fetch("/api/pokemon/guess", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre: nombreIntento })
            });
            const data = await res.json();

            // Mostramos mensaje y la imagen del Pokémon
            setMensajeJuego(data.mensaje);
            setImagenPokemon(data.image || "");

            // Limpiamos el input
            setNombreIntento("");
            if (data.mensaje.includes("¡Correcto!")) {
                 setPistas(null); // Limpiar pistas solo si adivina
            }
        } catch (error) {
            console.error(error);
            setMensajeJuego("Error al enviar intento");
        }
    };

    return (
        <div style={{ padding: "20px", marginTop: "40px", borderTop: "2px dashed #ccc" }}>
            <h1>🎮 Juego: Adivina el Pokémon</h1>
            <p style={{ fontSize: "1.2rem", color: "#d63031" }}>{mensajeJuego}</p>

            {pistas && (
                <div style={{ marginBottom: "15px", fontSize: "1rem", color: "#2d3436", border: "1px solid #eee", padding: "10px", borderRadius: "8px" }}>
                    <h3>Pistas del Pokémon</h3>
                    <p><strong>ID:</strong> {pistas.id}</p>
                    <p><strong>Tipo(s):</strong> {pistas.types.join(", ")}</p>
                    <p><strong>Color:</strong> {pistas.color}</p>
                    <p><strong>Altura:</strong> {pistas.height} m</p>
                    <p><strong>Peso:</strong> {pistas.weight} kg</p>
                    <p><strong>Ataque(s) clave:</strong> {pistas.moves.slice(0, 3).join(", ")}</p> {/* Mostrar solo 3 ataques */}
                </div>
            )}

            <input
                type="text"
                value={nombreIntento}
                onChange={(e) => setNombreIntento(e.target.value)}
                placeholder="Escribe el nombre del Pokémon"
                style={{
                    padding: "10px 15px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "2px solid #0984e3",
                    width: "200px",
                    textAlign: "center",
                    marginBottom: "15px"
                }}
            />
            <br />

            <button
                onClick={enviarIntento}
                style={{
                    padding: "10px 20px",
                    marginRight: "10px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#00b894",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "background-color 0.3s"
                }}
                onMouseOver={e => e.target.style.backgroundColor = "#019875"}
                onMouseOut={e => e.target.style.backgroundColor = "#00b894"}
            >
                Intentar
            </button>

            <button
                onClick={reiniciarJuego}
                style={{
                    padding: "10px 20px",
                    fontSize: "1rem",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#0984e3",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "background-color 0.3s"
                }}
                onMouseOver={e => e.target.style.backgroundColor = "#0652dd"}
                onMouseOut={e => e.target.style.backgroundColor = "#0984e3"}
            >
                Nuevo Pokémon
            </button>

            {imagenPokemon && (
                <div style={{ marginTop: "20px" }}>
                    <img src={imagenPokemon} alt="Pokémon adivinado" style={{ width: "250px", height: "250px", border: "3px solid #0984e3", borderRadius: "15px" }} />
                </div>
            )}
        </div>
    );
}
export default App;