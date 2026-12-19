"use client";

import { useEffect, useState, FormEvent } from "react";

interface CartaItem {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  fecha?: string;
  createdAt?: string;
}

const SUGERENCIAS_RAPIDAS = [
  "Este año me porté muy bien y quiero desear mucha alegría para mi familia.",
  "Me gustaría pedir un libro de aventuras y salud para todos en casa.",
  "Gracias por la magia de cada Navidad. ¡Mándale saludos a Rodolfo y a los elfos!",
  "Quiero pedir paz, buenos momentos con mis amigos y una sorpresa bajo el árbol.",
];

const MAX_CARACTERES = 500;

const COPOS_NIEVE = [
  { left: "4%", size: 4, duration: 14, delay: 0, mobile: true },
  { left: "11%", size: 6, duration: 18, delay: -4, mobile: false },
  { left: "18%", size: 5, duration: 15, delay: -9, mobile: true },
  { left: "26%", size: 4, duration: 20, delay: -2, mobile: false },
  { left: "34%", size: 6, duration: 16, delay: -11, mobile: true },
  { left: "42%", size: 5, duration: 19, delay: -6, mobile: false },
  { left: "50%", size: 4, duration: 15, delay: -3, mobile: true },
  { left: "58%", size: 6, duration: 21, delay: -13, mobile: false },
  { left: "66%", size: 5, duration: 17, delay: -7, mobile: true },
  { left: "74%", size: 4, duration: 14, delay: -1, mobile: false },
  { left: "82%", size: 6, duration: 18, delay: -10, mobile: true },
  { left: "90%", size: 5, duration: 16, delay: -5, mobile: false },
  { left: "96%", size: 4, duration: 20, delay: -8, mobile: true },
];

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [edad, setEdad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<"postal" | "recientes">("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaItem | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaItem[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);
  const [generandoVoz, setGenerandoVoz] = useState(false);
  const [reproduciendoVoz, setReproduciendoVoz] = useState(false);

  const cargarCartasRecientes = async () => {
    try {
      setCargandoRecientes(true);
      const res = await fetch("/api/cartas");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso para no interrumpir la experiencia si falla la carga inicial
    } finally {
      setCargandoRecientes(false);
    }
  };

  useEffect(() => {
    cargarCartasRecientes();
  }, []);

  const aplicarSugerencia = (texto: string) => {
    setCarta(texto.slice(0, MAX_CARACTERES));
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !carta.trim()) {
      setError(
        "Por favor, completa los campos obligatorios: Tu nombre y Tu carta para Santa."
      );
      return;
    }

    if (carta.trim().length > MAX_CARACTERES) {
      setError(`Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const nombreCompleto = [nombre.trim(), apellido.trim()]
        .filter(Boolean)
        .join(" ");

      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreCompleto,
          ciudad: ciudad.trim(),
          edad: edad.trim(),
          carta: carta.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Ocurrió un error al enviar tu carta.");
        return;
      }

      setPostalActual(data.carta);
      setCartasRecientes((prev) => [data.carta, ...prev].slice(0, 25));
      setNombre("");
      setApellido("");
      setCiudad("");
      setEdad("");
      setCarta("");
    } catch {
      setError("No se pudo conectar con el Polo Norte. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const formatearFecha = (iso: string) => {
    try {
      return new Intl.DateTimeFormat("es-ES", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return "";
    }
  };

  const reproducirVozSanta = async () => {
    if (!postalActual || generandoVoz) return;
    setError(null);
    setGenerandoVoz(true);

    try {
      const res = await fetch("/api/voz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: postalActual.respuesta }),
      });

      const data = await res.json();
      if (!res.ok || !data.audioBase64) {
        setError(data.error || "No se pudo reproducir la voz de Santa.");
        return;
      }

      const audio = new Audio(
        `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`
      );
      setReproduciendoVoz(true);
      audio.onended = () => setReproduciendoVoz(false);
      audio.onerror = () => setReproduciendoVoz(false);
      await audio.play();
    } catch {
      setError("No se pudo reproducir la voz de Santa.");
      setReproduciendoVoz(false);
    } finally {
      setGenerandoVoz(false);
    }
  };

  return (
    <div
      className="relative min-h-screen text-[#0b2533]"
      style={{
        backgroundColor: "#0a3d56",
        backgroundImage:
          "radial-gradient(circle at 20% 20%, rgba(43, 158, 194, 0.35) 0%, transparent 55%), radial-gradient(circle at 80% 80%, rgba(7, 37, 53, 0.85) 0%, transparent 60%)",
      }}
    >
      {/* Fondo ilustrado: salón invernal con esferas plateadas y pinos nevados */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 800"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-35"
        >
          <defs>
            <radialGradient id="esferaPlateada" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0f5c7a" />
            </radialGradient>
          </defs>

          {/* Esferas plateadas colgantes */}
          <g stroke="#bae6fd" strokeWidth="1.5" opacity="0.8">
            <line x1="360" y1="0" x2="360" y2="160" />
            <circle cx="360" cy="185" r="28" fill="url(#esferaPlateada)" />

            <line x1="470" y1="0" x2="470" y2="110" />
            <circle cx="470" cy="130" r="20" fill="url(#esferaPlateada)" />

            <line x1="590" y1="0" x2="590" y2="195" />
            <circle cx="590" cy="222" r="30" fill="url(#esferaPlateada)" />

            <line x1="720" y1="0" x2="720" y2="130" />
            <circle cx="720" cy="155" r="25" fill="url(#esferaPlateada)" />

            <line x1="850" y1="0" x2="850" y2="180" />
            <circle cx="850" cy="208" r="32" fill="url(#esferaPlateada)" />

            <line x1="970" y1="0" x2="970" y2="120" />
            <circle cx="970" cy="142" r="22" fill="url(#esferaPlateada)" />

            <line x1="1080" y1="0" x2="1080" y2="165" />
            <circle cx="1080" cy="190" r="26" fill="url(#esferaPlateada)" />
          </g>

          {/* Pinos nevados a los costados */}
          <g fill="#072c3f">
            <polygon points="120,800 220,340 320,800" />
            <polygon points="150,620 220,310 290,620" fill="#0f4c6b" />
            <polygon points="1120,800 1220,360 1320,800" />
            <polygon points="1150,630 1220,330 1290,630" fill="#0f4c6b" />
          </g>

          {/* Destellos plateados en los pinos */}
          <g fill="#e0f2fe" opacity="0.85">
            <circle cx="200" cy="440" r="5" />
            <circle cx="240" cy="500" r="6" />
            <circle cx="185" cy="560" r="5" />
            <circle cx="255" cy="610" r="7" />
            <circle cx="1200" cy="460" r="5" />
            <circle cx="1240" cy="520" r="6" />
            <circle cx="1185" cy="580" r="5" />
            <circle cx="1255" cy="630" r="7" />
          </g>
        </svg>
      </div>

      {/* Nieve sutil en el fondo (GPU-composited, reducida en móvil) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {COPOS_NIEVE.map((copo, idx) => (
          <span
            key={idx}
            className={`snowflake ${copo.mobile ? "" : "hidden sm:block"}`}
            style={{
              left: copo.left,
              width: `${copo.size}px`,
              height: `${copo.size}px`,
              animationDuration: `${copo.duration}s`,
              animationDelay: `${copo.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Encabezado festivo moderno */}
      <header className="relative z-10 border-b border-[#7dd3fc]/30 bg-[#062434]/85 text-white shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7dd3fc]/40 bg-gradient-to-br from-[#0f5c7a] to-[#072c3f] text-2xl shadow-inner">
              ✉️
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7dd3fc]/30 bg-[#0f5c7a]/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#bae6fd]">
                Correo Oficial · Polo Norte
              </span>
              <h1 className="mt-1 bg-gradient-to-r from-white via-[#e0f2fe] to-[#7dd3fc] bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl">
                La Correspondencia de Santa
              </h1>
            </div>
          </div>
          <p className="max-w-xs text-sm text-[#cbd5e1] sm:text-right">
            Escribe tus deseos y recibe una postal directa desde el taller navideño.
          </p>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          {/* Panel izquierdo: Formulario con contorno clásico de carta */}
          <div
            className="rounded-2xl p-[6px] shadow-xl"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, #c8102e 0px, #c8102e 12px, #ffffff 12px, #ffffff 22px, #0f5c7a 22px, #0f5c7a 34px, #ffffff 34px, #ffffff 44px)",
            }}
          >
          <section className="rounded-xl border border-[#bae6fd]/70 bg-white/95 p-6 backdrop-blur-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#0a3d56]">
                Escribe tu carta
              </h2>
              <p className="mt-1 text-sm text-[#335c70]">
                Completa los datos para que los elfos la lleven al escritorio de Santa.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Línea 1: Nombre y Apellido */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-sm font-semibold text-[#3b2820]"
                  >
                    Tu nombre <span className="text-[#c8102e]">*</span>
                  </label>
                  <input
                    id="nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Sofía"
                    maxLength={80}
                    className="mt-1.5 w-full rounded-xl border border-[#d9c5ad] bg-[#fffdf9] px-3.5 py-2.5 text-sm text-[#2b1d16] placeholder-[#9c8778] focus:border-[#8b1e24] focus:outline-none focus:ring-2 focus:ring-[#8b1e24]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apellido"
                    className="block text-sm font-semibold text-[#3b2820]"
                  >
                    Tu apellido
                  </label>
                  <input
                    id="apellido"
                    type="text"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    placeholder="Ej. García"
                    maxLength={80}
                    className="mt-1.5 w-full rounded-xl border border-[#d9c5ad] bg-[#fffdf9] px-3.5 py-2.5 text-sm text-[#2b1d16] placeholder-[#9c8778] focus:border-[#8b1e24] focus:outline-none focus:ring-2 focus:ring-[#8b1e24]/20"
                  />
                </div>
              </div>

              {/* Línea 2: Edad y Ciudad */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edad"
                    className="block text-sm font-semibold text-[#3b2820]"
                  >
                    Edad
                  </label>
                  <input
                    id="edad"
                    type="number"
                    min={1}
                    max={120}
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                    placeholder="Ej. 8"
                    className="mt-1.5 w-full rounded-xl border border-[#d9c5ad] bg-[#fffdf9] px-3.5 py-2.5 text-sm text-[#2b1d16] placeholder-[#9c8778] focus:border-[#8b1e24] focus:outline-none focus:ring-2 focus:ring-[#8b1e24]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="block text-sm font-semibold text-[#3b2820]"
                  >
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    type="text"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej. Madrid"
                    maxLength={80}
                    className="mt-1.5 w-full rounded-xl border border-[#d9c5ad] bg-[#fffdf9] px-3.5 py-2.5 text-sm text-[#2b1d16] placeholder-[#9c8778] focus:border-[#8b1e24] focus:outline-none focus:ring-2 focus:ring-[#8b1e24]/20"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#3b2820]"
                  >
                    Tu carta para Santa <span className="text-[#c8102e]">*</span>
                  </label>
                  <span
                    className={`text-xs font-medium ${
                      carta.length > MAX_CARACTERES
                        ? "text-[#b91c1c]"
                        : "text-[#6b5649]"
                    }`}
                  >
                    {carta.length}/{MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  rows={5}
                  required
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año..."
                  maxLength={MAX_CARACTERES}
                  className="mt-1.5 w-full resize-none rounded-xl border border-[#d9c5ad] bg-[#fffdf9] px-3.5 py-2.5 text-sm leading-relaxed text-[#2b1d16] placeholder-[#9c8778] focus:border-[#8b1e24] focus:outline-none focus:ring-2 focus:ring-[#8b1e24]/20"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6b5649]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-[#decbb3] bg-[#fdf6ec] px-3 py-1.5 text-left text-xs font-medium text-[#5c3d2e] transition hover:border-[#8b1e24] hover:bg-[#f9ebdc] hover:text-[#8b1e24]"
                    >
                      {sugerencia.length > 48
                        ? `${sugerencia.slice(0, 48)}...`
                        : sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#f5c2c7] bg-[#f8d7da] px-4 py-3 text-sm font-medium text-[#842029]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl border border-[#7dd3fc]/60 bg-[#0f5c7a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0a465e] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#2b9ec2]/50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {enviando
                  ? "Los elfos están entregando tu carta..."
                  : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>
          </div>

          {/* Panel derecho: Buzón postal navideño */}
          <section className="rounded-2xl border border-[#bae6fd]/70 bg-white/95 p-6 shadow-xl backdrop-blur-sm sm:p-8">
            <div className="mb-5 flex flex-col gap-3 border-b border-[#e2e8f0] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold text-[#0a3d56]">
                Buzón Postal Navideño
              </h2>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Opciones del buzón"
                className="inline-flex rounded-xl border border-[#cbd5e1] bg-[#f1f5f9] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    tabActiva === "postal"
                      ? "bg-[#0f5c7a] text-white shadow-sm"
                      : "text-[#335c70] hover:text-[#0b2533]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    tabActiva === "recientes"
                      ? "bg-[#0f5c7a] text-white shadow-sm"
                      : "text-[#335c70] hover:text-[#0b2533]"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {tabActiva === "postal" ? (
              enviando ? (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#7dd3fc]/60 bg-[#f0f9ff] p-6 text-center">
                  <div className="relative mb-4 flex items-center justify-center">
                    <span className="animate-bounce text-4xl" aria-hidden="true">
                      🛷
                    </span>
                    <span
                      className="absolute -top-2 -right-4 animate-ping text-sm"
                      aria-hidden="true"
                    >
                      ✨
                    </span>
                    <span
                      className="absolute -bottom-1 -left-4 animate-pulse text-sm"
                      aria-hidden="true"
                    >
                      ❄️
                    </span>
                  </div>
                  <p className="text-base font-semibold text-[#0a3d56]">
                    Los elfos están entregando tu carta...
                  </p>
                  <p className="mt-1 text-sm text-[#335c70]">
                    Preparando el sello del Polo Norte.
                  </p>
                </div>
              ) : postalActual ? (
                <div
                  className="postal-enter rounded-2xl p-[6px] shadow-md"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, #c8102e 0px, #c8102e 12px, #ffffff 12px, #ffffff 22px, #0f5c7a 22px, #0f5c7a 34px, #ffffff 34px, #ffffff 44px)",
                  }}
                >
                <article className="relative overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#fffdf9] p-6 shadow-inner">
                  {/* Borde decorativo tipo correo aéreo */}
                  <div className="mb-4 flex items-start justify-between border-b border-[#eadbc8] pb-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#8b1e24]/10 px-2.5 py-0.5 text-xs font-semibold text-[#8b1e24]">
                        Postal Oficial · Polo Norte
                      </span>
                      <p className="mt-1.5 text-sm font-semibold text-[#3b2820]">
                        Para: {postalActual.nombre} ({postalActual.ciudad})
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div
                        className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c8102e] bg-gradient-to-br from-[#fff5f5] via-white to-[#e0f2fe] p-1.5 shadow-md ring-2 ring-[#c8102e]/20"
                        title="Timbre Oficial del Polo Norte"
                      >
                        <svg
                          viewBox="0 0 48 48"
                          className="h-12 w-12 drop-shadow-xs"
                          aria-hidden="true"
                        >
                          <circle cx="24" cy="24" r="22" fill="#0f5c7a" stroke="#c8102e" strokeWidth="2" />
                          <polygon points="24,4 26,9 31,9 27,12 28.5,17 24,14 19.5,17 21,12 17,9 22,9" fill="#fbbf24" />
                          <path d="M13 24 C15 14, 33 13, 35 24 Z" fill="#c8102e" />
                          <circle cx="35" cy="18" r="3" fill="#ffffff" />
                          <rect x="12" y="22" width="24" height="4" rx="2" fill="#ffffff" />
                          <circle cx="24" cy="30" r="6.5" fill="#fde2c8" />
                          <circle cx="21.5" cy="29" r="1" fill="#0f172a" />
                          <circle cx="26.5" cy="29" r="1" fill="#0f172a" />
                          <path d="M16.5 31 C16.5 39, 31.5 39, 31.5 31 C28.5 33, 19.5 33, 16.5 31 Z" fill="#ffffff" />
                          <circle cx="24" cy="31" r="1.4" fill="#c8102e" />
                        </svg>
                        <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-wider text-[#c8102e]">
                          Polo Norte
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={reproducirVozSanta}
                        disabled={generandoVoz || reproduciendoVoz}
                        className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#c8102e] bg-white px-3 py-1.5 text-xs font-semibold text-[#c8102e] shadow-sm transition hover:bg-[#fff5f5] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M5 10 C6 4, 18 3, 19 10 Z" fill="#c8102e" />
                          <circle cx="19" cy="7" r="1.8" fill="#c8102e" />
                          <circle cx="12" cy="13.5" r="4.5" fill="#fde2c8" />
                          <path d="M7.5 14 C7.5 19.5, 16.5 19.5, 16.5 14 C14.5 15.5, 9.5 15.5, 7.5 14 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                          <circle cx="12" cy="14" r="1" fill="#c8102e" />
                        </svg>
                        {generandoVoz
                          ? "Preparando..."
                          : reproduciendoVoz
                            ? "Hablando..."
                            : "Santa Claus"}
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#2b1d16] sm:text-base">
                    {postalActual.respuesta}
                  </p>
                </article>
                </div>
              ) : (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d9c5ad] bg-[#fffaf2] p-6 text-center">
                  <p className="text-base font-semibold text-[#3b2820]">
                    Tu postal aparecerá aquí
                  </p>
                  <p className="mt-1.5 max-w-sm text-sm text-[#6b5649]">
                    Envía tu carta desde el formulario de la izquierda y Santa te responderá con una postal personalizada.
                  </p>
                </div>
              )
            ) : (
              <div className="overflow-hidden rounded-2xl border-2 border-[#7f1d1d] bg-[#f5ebd6] shadow-inner">
                {/* Cabecera tipo buzón antiguo del Polo Norte */}
                <div className="flex items-center justify-between border-b-2 border-[#7f1d1d] bg-[#6b1118] px-4 py-3 text-[#fdf7eb]">
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-lg">
                      📮
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#fbbf24]">
                      Buzón Antiguo · Polo Norte
                    </span>
                  </div>
                  <div className="h-2.5 w-16 rounded-full border border-[#fbbf24]/50 bg-[#2b090c]" />
                </div>

                <div className="space-y-3 p-4">
                  {cargandoRecientes && cartasRecientes.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#4f3b2c]">
                      Cargando cartas recientes...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#b09773] bg-[#fcf6e8] p-6 text-center">
                      <p className="text-sm font-medium text-[#4f3b2c]">
                        Aún no hay cartas en el buzón. ¡Sé el primero en escribirle a Santa!
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-[400px] space-y-3 overflow-y-auto pr-1">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#d6c29f] bg-[#fcf7ec] p-4 shadow-xs transition hover:border-[#c8102e]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#6b1118]">
                              {item.nombre}
                              {item.ciudad ? (
                                <span className="font-normal text-[#5c473c]">
                                  {" "}
                                  desde {item.ciudad}
                                </span>
                              ) : null}
                            </p>
                            <span className="text-xs text-[#78614e]">
                              {formatearFecha(item.createdAt || item.fecha || "")}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm text-[#2b1d16]">
                            “{item.carta || item.respuesta}”
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual(item);
                              setTabActiva("postal");
                            }}
                            className="mt-2.5 text-xs font-semibold text-[#0f5c7a] hover:underline"
                          >
                            Ver postal de Santa →
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
