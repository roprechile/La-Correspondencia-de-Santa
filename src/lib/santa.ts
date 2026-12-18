export interface CartaInput {
  nombre: string;
  ciudad: string;
  edad?: string;
  carta: string;
}

export interface CartaGuardada extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

const MAX_CARTAS_EN_MEMORIA = 25;

// Almacén en memoria del servidor para las cartas recientes.
const cartasRecientes: CartaGuardada[] = [];

const PLANTILLAS_SANTA: Array<(input: CartaInput) => string> = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} desde ${ciudad}:

Muchas gracias por escribirme esta carta tan especial. Aquí en el Polo Norte la leímos junto a la chimenea mientras los elfos terminaban de envolver los últimos regalos en el taller.

Rodolfo ya está practicando sus vuelos nocturnos para iluminar el camino del trineo hacia ${ciudad} esta Navidad. Sigue manteniendo ese espíritu tan bonito y nunca dejes de soñar.

Con todo mi cariño navideño,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad, ${nombre}!

Qué alegría recibir noticias tuyas desde ${ciudad}. Agradezco de corazón que te hayas tomado el tiempo de enviarme tu carta hasta el Polo Norte.

Los elfos la guardaron en nuestro archivo dorado y ya están preparando todo para que el trineo despegue a tiempo. Incluso Rodolfo se asomó por la ventana del taller con su nariz brillante al escuchar tu nombre.

Te envío un abrazo enorme lleno de magia,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} de ${ciudad}:

¡Jo, jo, jo! Tu carta llegó volando directamente a mi escritorio. Muchas gracias por compartir tus deseos conmigo en esta época tan especial del año.

Mientras lees estas líneas, los elfos trabajan con mucha ilusión en los juguetes y yo reviso la ruta del trineo junto a Rodolfo para asegurarme de pasar por ${ciudad} sin falta.

¡Que la alegría y la paz iluminen tu hogar!
Santa Claus`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}! Un saludo muy cálido hasta ${ciudad}.

Acabo de terminar de leer tu carta con una taza de chocolate caliente en la mano. Gracias por escribirme con tanto entusiasmo; cartas como la tuya hacen que el invierno en el Polo Norte se sienta muy acogedor.

Los elfos ya anotaron cada detalle en la lista especial, y el trineo está casi listo para emprender el viaje nocturno guiado por Rodolfo.

Con los mejores deseos para ti y tu familia,
Santa Claus`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus.
 * Diseñada para poder reemplazarse fácilmente por una llamada a un modelo de IA en el futuro.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}

/**
 * Guarda una carta y su respuesta en la lista en memoria del servidor.
 */
export function guardarCarta(input: CartaInput, respuesta: string): CartaGuardada {
  const nuevaCarta: CartaGuardada = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  cartasRecientes.unshift(nuevaCarta);
  if (cartasRecientes.length > MAX_CARTAS_EN_MEMORIA) {
    cartasRecientes.length = MAX_CARTAS_EN_MEMORIA;
  }

  return nuevaCarta;
}

/**
 * Devuelve las cartas recientes almacenadas en memoria.
 */
export function obtenerCartasRecientes(): CartaGuardada[] {
  return [...cartasRecientes];
}
