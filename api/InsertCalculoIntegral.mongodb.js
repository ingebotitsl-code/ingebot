// =========================================================================
// IngeBot — ITS Lerdo
// Contenido académico de BARDOK
// Asignatura: Cálculo Integral (ACF-0902)
// Temario oficial del Tecnológico Nacional de México
//
// Resumen: 4 temas, 31 subtemas, todos con texto y ejemplos.
//
// IMPORTANTE: este script NO usa use("..."). En algunos entornos esa
// instrucción no se aplica y todo termina escribiéndose en la base "test",
// que no es la que lee el backend. Aquí la base se toma de forma explícita
// con getSiblingDB, que funciona igual en mongosh y en los playgrounds.
//
// PASOS
//   1. Verifica que BASE sea la que declara MONGODB_DATABASE en backend/.env
//   2. Ejecuta el archivo completo y revisa el reporte.
//   3. En la carpeta frontend ejecuta:  php artisan optimize:clear
// =========================================================================

const BASE = "ChatBot";
const NOMBRE = "Cálculo Integral";

const baseDatos = db.getSiblingDB(BASE);
const ahora = new Date();

print("Base de datos en uso: " + baseDatos.getName());
print("");

const temas = [
  {
    numero: "1",
    titulo: "Teorema fundamental del cálculo",
    texto: "La integral nace de un problema geométrico: medir el área bajo una curva. Este tema construye la integral definida a partir de sumas de rectángulos y culmina en el teorema fundamental del cálculo, que revela que derivar e integrar son operaciones inversas. Ese resultado es el que convierte el cálculo de áreas en un procedimiento algebraico.",
    subtemas: [
      {
        numero: "1.1",
        titulo: "Medición aproximada de figuras amorfas",
        texto: "Una figura amorfa es aquella sin fórmula geométrica conocida para su área. La estrategia consiste en cubrirla con figuras simples cuya área sí se sabe calcular, normalmente rectángulos, y sumar.\n\nCon pocos rectángulos la aproximación es burda; al aumentar su número y reducir su ancho, el error disminuye. Esa idea de refinar indefinidamente es el germen de la integral definida y conviene entenderla bien antes de formalizarla.",
        ejemplos: ["Para el área bajo y = x² entre 0 y 1:\n4 rectángulos  → aproximación 0.2188\n10 rectángulos → 0.2850\n100 rectángulos → 0.3284\nValor exacto: 1/3 ≈ 0.3333"]
      },
      {
        numero: "1.2",
        titulo: "Notación sumatoria",
        texto: "La letra sigma mayúscula abrevia una suma de muchos términos. Debajo se indica el índice y su valor inicial, arriba el final, y a la derecha el término general.\n\nLas propiedades útiles son que una constante sale de la suma y que la suma de una suma se separa. Conviene memorizar tres fórmulas que aparecerán al calcular sumas de Riemann: la suma de los primeros n enteros es n(n+1)/2; la de sus cuadrados, n(n+1)(2n+1)/6; y la de sus cubos, el cuadrado de la primera.",
        ejemplos: ["∑(i=1 a 4) i² = 1 + 4 + 9 + 16 = 30\nCon la fórmula: 4(5)(9)/6 = 30"]
      },
      {
        numero: "1.3",
        titulo: "Sumas de Riemann",
        texto: "Una suma de Riemann aproxima el área bajo una curva dividiendo el intervalo en n subintervalos y levantando sobre cada uno un rectángulo cuya altura es el valor de la función en algún punto del subintervalo.\n\nSegún qué punto se elija se obtienen la suma por la izquierda, por la derecha o la del punto medio, que suele ser la más precisa. Si la partición es regular, el ancho de cada rectángulo es (b-a)/n.\n\nAl hacer n tender a infinito, las tres convergen al mismo valor: la integral definida.",
        ejemplos: ["f(x) = x en [0, 2] con n = 4, por la derecha:\nΔx = 0.5\n0.5(0.5 + 1 + 1.5 + 2) = 2.5\nValor exacto: 2"]
      },
      {
        numero: "1.4",
        titulo: "Definición de integral definida",
        texto: "La integral definida de f entre a y b se define como el límite de las sumas de Riemann cuando el número de subintervalos tiende a infinito.\n\nSu interpretación geométrica es el área con signo entre la curva y el eje x: las regiones por encima suman y las de abajo restan. Por eso una integral puede dar cero o negativo aunque haya área encerrada.\n\nConviene distinguir desde ahora: la integral definida es un número, mientras que la indefinida, del tema 2, es una familia de funciones.",
        ejemplos: ["∫ de 0 a π de sen(x) dx = 2\n∫ de 0 a 2π de sen(x) dx = 0\n\nEn el segundo caso el área bajo el eje cancela la de arriba."]
      },
      {
        numero: "1.5",
        titulo: "Teorema de existencia",
        texto: "Establece que si una función es continua en un intervalo cerrado, entonces es integrable en él. La continuidad es condición suficiente para que la integral exista.\n\nNo es condición necesaria: hay funciones discontinuas que también son integrables, por ejemplo las que tienen un número finito de discontinuidades de salto. Lo que impide la integrabilidad son comportamientos más severos, como una cantidad infinita de discontinuidades o una función no acotada.",
        ejemplos: ["f(x) = x² es continua en [0, 5], luego es integrable.\nUna función escalón con un salto también lo es.\nf(x) = 1/x en [-1, 1] no lo es: no está acotada."]
      },
      {
        numero: "1.6",
        titulo: "Propiedades de la integral definida",
        texto: "Las propiedades operativas básicas son cuatro.\n\nLinealidad: la integral de una suma es la suma de las integrales, y las constantes salen del signo integral.\n\nIntervalo nulo: si los límites coinciden, la integral vale cero.\n\nInversión de límites: intercambiarlos cambia el signo del resultado.\n\nAditividad: si c está entre a y b, la integral de a a b es la suma de las integrales de a a c y de c a b. Esta última es la que permite integrar funciones definidas por partes.",
        ejemplos: ["∫ de 1 a 3 de (2x + 5) dx = 2∫x dx + 5∫dx = 8 + 10 = 18", "∫ de 3 a 1 f(x) dx = -∫ de 1 a 3 f(x) dx"]
      },
      {
        numero: "1.7",
        titulo: "Función primitiva",
        texto: "Una primitiva o antiderivada de f es una función F cuya derivada es f. Es el proceso inverso de derivar.\n\nUn punto que conviene fijar: las primitivas no son únicas. Si F es una primitiva, entonces F más cualquier constante también lo es, porque la derivada de una constante es cero. De ahí viene la constante de integración que acompaña siempre a la integral indefinida.\n\nGeométricamente, todas las primitivas de una misma función son curvas paralelas desplazadas verticalmente.",
        ejemplos: ["f(x) = 2x\nPrimitivas: x², x² + 7, x² - 3, ...\nFamilia completa: x² + C"]
      },
      {
        numero: "1.8",
        titulo: "Teorema del valor intermedio",
        texto: "Si una función es continua en un intervalo cerrado, toma todos los valores comprendidos entre los que alcanza en los extremos. Es decir, no puede pasar de un valor a otro sin recorrer los intermedios.\n\nEn su versión para integrales, el teorema del valor medio garantiza que existe un punto donde el valor de la función iguala al promedio de la función en el intervalo, que se calcula dividiendo la integral entre la longitud del intervalo.\n\nEse valor promedio tiene aplicación directa en ingeniería: velocidad media, temperatura media, corriente eficaz.",
        ejemplos: ["Valor promedio de f(x) = x² en [0, 3]:\n(1/3)·∫ de 0 a 3 de x² dx = (1/3)(9) = 3"]
      },
      {
        numero: "1.9",
        titulo: "Teorema fundamental del cálculo",
        texto: "Es el resultado central del curso y tiene dos partes.\n\nLa primera afirma que si se define una función como la integral de f desde un punto fijo hasta x, entonces su derivada es f. Derivar deshace integrar.\n\nLa segunda es la de uso práctico: la integral definida de f entre a y b se calcula hallando cualquier primitiva F y evaluando F(b) - F(a).\n\nSu importancia es difícil de exagerar: convierte el cálculo de áreas, que requería límites de sumas infinitas, en una resta de dos evaluaciones.",
        ejemplos: ["∫ de 1 a 4 de x² dx\nPrimitiva: x³/3\n= 64/3 - 1/3 = 21"]
      },
      {
        numero: "1.10",
        titulo: "Cálculo de integrales definidas básicas",
        texto: "Aplicación directa del teorema fundamental con las primitivas inmediatas, que son las derivadas leídas al revés.\n\nLas más usadas: la integral de xⁿ es x^(n+1)/(n+1), válida salvo para n = -1; la de 1/x es el logaritmo natural del valor absoluto de x; la de eˣ es eˣ; la de sen x es -cos x; y la de cos x es sen x.\n\nAl evaluar entre límites, la constante de integración se cancela, por eso no se escribe en las integrales definidas.",
        ejemplos: ["∫ de 0 a π/2 de cos(x) dx = [sen x] = 1 - 0 = 1", "∫ de 1 a e de (1/x) dx = [ln x] = 1 - 0 = 1"]
      },
    ]
  },
  {
    numero: "2",
    titulo: "Métodos de integración e integral indefinida",
    texto: "Derivar es un procedimiento mecánico; integrar no lo es. No existe una regla universal, sino un conjunto de técnicas, y buena parte del trabajo consiste en reconocer cuál aplicar. Este tema presenta la integral indefinida y los seis métodos del temario oficial.",
    subtemas: [
      {
        numero: "2.1",
        titulo: "Definición de integral indefinida",
        texto: "La integral indefinida de f es el conjunto de todas sus primitivas, y se escribe como la integral sin límites, añadiendo la constante C.\n\nLa diferencia con la definida es importante y conviene tenerla clara: la definida es un número y representa un área; la indefinida es una familia de funciones.\n\nOlvidar la constante de integración es el error más frecuente del tema. No es un detalle de notación: la constante es lo que hace que la respuesta sea completa.",
        ejemplos: ["∫ 3x² dx = x³ + C\n\nComprobación: la derivada de x³ + C es 3x², sea cual sea C."]
      },
      {
        numero: "2.2",
        titulo: "Propiedades de integrales indefinidas",
        texto: "Las propiedades son las heredadas de la derivación.\n\nLa integral de una suma o resta es la suma o resta de las integrales. Una constante que multiplica sale fuera del signo integral.\n\nDos advertencias que ahorran errores: la integral de un producto no es el producto de las integrales, y la de un cociente no es el cociente de las integrales. Para esos casos existen métodos específicos.",
        ejemplos: ["∫ (4x³ - 2sen x) dx = x⁴ + 2cos x + C", "∫ (x·cos x) dx NO es (x²/2)(sen x). Requiere integración por partes."]
      },
      {
        numero: "2.3.1",
        titulo: "Integrales directas",
        texto: "Son las que se resuelven reconociendo de inmediato la primitiva, sin transformar la expresión. Corresponden a leer al revés la tabla de derivadas.\n\nDominar esta tabla es requisito para todo lo demás: los otros métodos sirven precisamente para llevar una integral complicada a la forma de una directa. Conviene memorizarla antes de avanzar.",
        ejemplos: ["∫ x⁵ dx = x⁶/6 + C\n∫ e^x dx = e^x + C\n∫ sec²x dx = tan x + C\n∫ (1/√(1-x²)) dx = arcsen x + C"]
      },
      {
        numero: "2.3.2",
        titulo: "Integración por cambio de variable",
        texto: "También llamado sustitución, es el método inverso de la regla de la cadena y el más usado de todos.\n\nEl procedimiento es: identificar una parte de la expresión como u, calcular du derivando, sustituir de modo que la integral quede completamente en términos de u, resolver y volver a la variable original.\n\nLa clave está en elegir bien u: suele ser la función interna de una composición, o aquella cuya derivada aparece, hasta constantes, multiplicando en la integral. En integrales definidas, una alternativa limpia es cambiar también los límites y no deshacer la sustitución.",
        ejemplos: ["∫ 2x·cos(x²) dx\nu = x²,  du = 2x dx\n= ∫ cos(u) du = sen(u) + C\n= sen(x²) + C"]
      },
      {
        numero: "2.3.3",
        titulo: "Integración por partes",
        texto: "Es el método inverso de la regla del producto. Su fórmula establece que la integral de u dv es uv menos la integral de v du.\n\nSirve cuando el integrando es producto de funciones de naturaleza distinta, por ejemplo un polinomio por una exponencial o por un logaritmo.\n\nPara elegir u conviene seguir el orden del acrónimo ILATE: inversas trigonométricas, logarítmicas, algebraicas, trigonométricas y exponenciales. Lo que aparezca primero en esa lista se toma como u, y el resto como dv. En algunos casos el método debe aplicarse dos veces.",
        ejemplos: ["∫ x·e^x dx\nu = x,  dv = e^x dx\ndu = dx,  v = e^x\n= x·e^x - ∫ e^x dx\n= x·e^x - e^x + C"]
      },
      {
        numero: "2.3.4",
        titulo: "Integrales trigonométricas",
        texto: "Se resuelven transformando el integrando con identidades hasta llevarlo a una forma directa o apta para sustitución.\n\nPara potencias de seno y coseno: si alguna es impar, se separa un factor y se usa la identidad fundamental para el resto; si ambas son pares, se recurre a las identidades de ángulo mitad.\n\nPara potencias de tangente y secante se usa la identidad que relaciona secante al cuadrado con tangente al cuadrado más uno.\n\nDominar las identidades básicas es más importante aquí que el procedimiento mismo.",
        ejemplos: ["∫ sen³x dx\n= ∫ sen²x·sen x dx\n= ∫ (1 - cos²x)·sen x dx\nu = cos x\n= -cos x + cos³x/3 + C"]
      },
      {
        numero: "2.3.5",
        titulo: "Integración por sustitución trigonométrica",
        texto: "Se aplica cuando aparecen radicales de ciertas formas, y consiste en sustituir x por una función trigonométrica para eliminar la raíz.\n\nPara la raíz de a² - x² se usa x = a·sen θ.\nPara la raíz de a² + x² se usa x = a·tan θ.\nPara la raíz de x² - a² se usa x = a·sec θ.\n\nTras integrar hay que regresar a la variable original, y para eso conviene dibujar el triángulo rectángulo que corresponde a la sustitución: de ahí se leen directamente las razones necesarias.",
        ejemplos: ["∫ dx/√(9 - x²)\nx = 3·sen θ,  dx = 3·cos θ dθ\n√(9 - x²) = 3·cos θ\n= ∫ dθ = θ + C\n= arcsen(x/3) + C"]
      },
      {
        numero: "2.3.6",
        titulo: "Integración por fracciones parciales",
        texto: "Se aplica a funciones racionales, es decir, cocientes de polinomios. Consiste en descomponer la fracción en una suma de fracciones más simples que sí se saben integrar.\n\nRequisito previo: el grado del numerador debe ser menor que el del denominador. Si no lo es, primero se hace la división de polinomios.\n\nDespués se factoriza el denominador y se plantea una fracción por cada factor. Los casos son: factores lineales distintos, factores lineales repetidos, que requieren una fracción por cada potencia, y factores cuadráticos irreducibles, cuyos numeradores son de la forma Ax + B.",
        ejemplos: ["∫ dx/(x² - 1)\n1/((x-1)(x+1)) = A/(x-1) + B/(x+1)\nA = 1/2,  B = -1/2\n= (1/2)ln|x-1| - (1/2)ln|x+1| + C"]
      },
    ]
  },
  {
    numero: "3",
    titulo: "Aplicaciones de la integral",
    texto: "La integral no sirve solo para medir áreas planas. Este tema la aplica al cálculo de longitudes de curva, volúmenes de sólidos e integrales con límites infinitos, y cierra con aplicaciones físicas. Es donde la herramienta muestra su alcance en ingeniería.",
    subtemas: [
      {
        numero: "3.1",
        titulo: "Áreas",
        texto: "ÁREA BAJO LA GRÁFICA. Para una función no negativa, es directamente la integral definida entre los límites. Si la función toma valores negativos, hay que integrar por tramos usando el valor absoluto, porque de lo contrario las áreas se cancelan.\n\nÁREA ENTRE DOS GRÁFICAS. Se integra la diferencia entre la función superior y la inferior. El procedimiento empieza por encontrar los puntos de intersección, que fijan los límites, y por determinar cuál función está arriba en cada tramo.\n\nCuando las curvas se cruzan dentro del intervalo, hay que dividir la integral en los puntos de cruce.",
        ejemplos: ["Área entre y = x² y y = x:\nIntersecciones en x = 0 y x = 1\n∫ de 0 a 1 de (x - x²) dx = 1/2 - 1/3 = 1/6"]
      },
      {
        numero: "3.2",
        titulo: "Longitud de curvas",
        texto: "La longitud de arco de una curva se obtiene integrando la raíz de uno más el cuadrado de la derivada, entre los límites del intervalo.\n\nLa idea detrás es aproximar la curva con segmentos rectos y aplicar el teorema de Pitágoras a cada uno; al hacerlos infinitesimales se obtiene la integral.\n\nConviene advertir que estas integrales rara vez tienen primitiva elemental: aun en casos sencillos suelen requerir métodos numéricos, lo que no resta validez al planteamiento.",
        ejemplos: ["Longitud de y = x^(3/2) entre x = 0 y x = 1:\ny' = (3/2)x^(1/2)\nL = ∫ de 0 a 1 de √(1 + (9/4)x) dx ≈ 1.44"]
      },
      {
        numero: "3.3",
        titulo: "Cálculo de volúmenes de sólidos de revolución",
        texto: "Un sólido de revolución se genera al girar una región plana alrededor de un eje. Hay dos métodos.\n\nMÉTODO DE DISCOS O ARANDELAS. Se corta el sólido perpendicularmente al eje de giro; cada rebanada es un disco de radio igual a la función. El volumen es pi por la integral del cuadrado del radio. Si hay un hueco, se restan los cuadrados de los radios externo e interno.\n\nMÉTODO DE CAPAS CILÍNDRICAS. Se corta paralelamente al eje; cada capa es un cilindro delgado. El volumen es dos pi por la integral del radio por la altura.\n\nEl criterio para elegir es práctico: conviene el que evite despejar la función respecto a la otra variable.",
        ejemplos: ["Girar y = x² en [0, 2] alrededor del eje x:\nV = π∫ de 0 a 2 de (x²)² dx = π(32/5) ≈ 20.1"]
      },
      {
        numero: "3.4",
        titulo: "Integrales impropias",
        texto: "Son aquellas en las que el intervalo de integración es infinito, o la función no está acotada dentro del intervalo.\n\nSe resuelven sustituyendo el límite problemático por una variable y tomando el límite al final. Si ese límite existe y es finito, la integral converge; si no, diverge.\n\nUn resultado que sorprende y vale la pena recordar: una región de extensión infinita puede tener área finita. Ocurre con 1/x² en el intervalo de 1 a infinito, mientras que con 1/x no ocurre.",
        ejemplos: ["∫ de 1 a ∞ de (1/x²) dx = lím [-1/x] = 1  (converge)\n∫ de 1 a ∞ de (1/x) dx = lím [ln x] = ∞  (diverge)"]
      },
      {
        numero: "3.5",
        titulo: "Aplicaciones",
        texto: "La integral mide cualquier cantidad que se acumule de forma continua, lo que explica su presencia en toda la ingeniería.\n\nEn física: trabajo realizado por una fuerza variable, presión sobre una superficie sumergida, centro de masa y momentos de inercia.\n\nEn economía: excedente del consumidor y del productor, valor presente de un flujo continuo de ingresos.\n\nEn probabilidad: la integral de una función de densidad da la probabilidad de un intervalo.\n\nEl patrón es siempre el mismo: cuando algo varía de forma continua, la integral acumula su efecto total.",
        ejemplos: ["Trabajo de un resorte con constante k, estirado de 0 a d:\nW = ∫ de 0 a d de (kx) dx = kd²/2"]
      },
    ]
  },
  {
    numero: "4",
    titulo: "Series",
    texto: "Una serie es una suma de infinitos términos, y su estudio responde a una pregunta que no es obvia: cuándo esa suma tiene un valor finito. Las series permiten representar funciones complicadas como polinomios infinitos, lo que las vuelve una herramienta central para el cálculo numérico y para la aproximación de funciones en ingeniería.",
    subtemas: [
      {
        numero: "4.1",
        titulo: "Definición de sucesión",
        texto: "Una sucesión es una lista ordenada e infinita de números, que formalmente es una función cuyo dominio son los enteros positivos. Cada elemento se identifica por su posición.\n\nUna sucesión converge si sus términos se aproximan a un valor fijo conforme el índice crece; si no, diverge.\n\nConviene no confundir sucesión con serie: la sucesión es la lista de términos, la serie es la suma de esos términos. Es la distinción que más se confunde al iniciar el tema.",
        ejemplos: ["aₙ = 1/n  →  1, 1/2, 1/3, 1/4, ...  converge a 0\nbₙ = n   →  1, 2, 3, 4, ...  diverge"]
      },
      {
        numero: "4.2",
        titulo: "Definición de serie",
        texto: "Una serie es la suma de los términos de una sucesión.\n\nFINITA: tiene un número determinado de sumandos y siempre produce un resultado concreto.\n\nINFINITA: continúa indefinidamente. Su valor se define como el límite de las sumas parciales, que son las sumas de los primeros n términos. Si ese límite existe, la serie converge y su suma es ese valor; si no, diverge.\n\nLa serie geométrica es el caso fundamental: converge cuando la razón tiene valor absoluto menor que uno, y en ese caso su suma es el primer término dividido entre uno menos la razón.",
        ejemplos: ["Geométrica con a = 1 y r = 1/2:\n1 + 1/2 + 1/4 + 1/8 + ... = 1/(1 - 1/2) = 2", "Serie armónica: 1 + 1/2 + 1/3 + ... diverge, aunque sus términos tiendan a cero."]
      },
      {
        numero: "4.3",
        titulo: "Serie numérica y convergencia: criterios de la razón, de la raíz y de la integral",
        texto: "Determinar si una serie converge requiere criterios, porque calcular la suma rara vez es posible.\n\nCRITERIO DEL TÉRMINO N. Si los términos no tienden a cero, la serie diverge con seguridad. Que tiendan a cero no garantiza convergencia, como muestra la serie armónica.\n\nCRITERIO DE LA RAZÓN. Se calcula el límite del cociente entre un término y el anterior, en valor absoluto. Si es menor que uno converge, si es mayor diverge, y si es igual a uno no decide. Es el más útil con factoriales y potencias.\n\nCRITERIO DE LA RAÍZ. Se toma el límite de la raíz n-ésima del término, en valor absoluto, con la misma regla de decisión. Conviene cuando el término general está elevado a la n.\n\nCRITERIO DE LA INTEGRAL. Si la función asociada es positiva, continua y decreciente, la serie converge exactamente cuando converge su integral impropia.",
        ejemplos: ["∑ 1/n! por el criterio de la razón:\nlím |aₙ₊₁/aₙ| = lím 1/(n+1) = 0 < 1\nConverge.", "∑ 1/n² por el criterio de la integral:\n∫ de 1 a ∞ de 1/x² dx = 1, finita. Converge."]
      },
      {
        numero: "4.4",
        titulo: "Series de potencias",
        texto: "Una serie de potencias es una suma infinita de términos de la forma cₙ(x - a)ⁿ, donde a es el centro.\n\nA diferencia de las series numéricas, su convergencia depende del valor de x: converge para algunos valores y diverge para otros.\n\nLo relevante es que, dentro de su intervalo de convergencia, una serie de potencias define una función que puede derivarse e integrarse término a término. Eso permite tratar funciones complicadas como si fueran polinomios.",
        ejemplos: ["∑ xⁿ = 1 + x + x² + x³ + ...\nEs geométrica con razón x.\nConverge a 1/(1-x) cuando |x| < 1."]
      },
      {
        numero: "4.5",
        titulo: "Radio de convergencia",
        texto: "El radio de convergencia R delimita el intervalo donde la serie de potencias converge: lo hace para los valores cuya distancia al centro es menor que R, y diverge para los que están más lejos.\n\nSe calcula normalmente con el criterio de la razón. Hay tres casos: R puede ser cero, y entonces la serie solo converge en el centro; puede ser infinito, y converge para todo real; o puede ser un número positivo.\n\nEn los extremos del intervalo el criterio no decide, así que deben analizarse por separado sustituyendo cada uno.",
        ejemplos: ["∑ xⁿ/n!  tiene R = ∞: converge para todo x.\n∑ n!·xⁿ tiene R = 0: solo converge en x = 0.\n∑ xⁿ/n tiene R = 1."]
      },
      {
        numero: "4.6",
        titulo: "Serie de Taylor",
        texto: "La serie de Taylor representa una función como una suma infinita de potencias, construida a partir de sus derivadas en un punto. Cada coeficiente es la derivada de orden n evaluada en el centro, dividida entre n factorial.\n\nCuando el centro es cero recibe el nombre de serie de Maclaurin, que es la forma más usada.\n\nLa idea de fondo es que una función suave puede aproximarse por polinomios, y que la aproximación mejora al incluir más términos. Es el fundamento de cómo las calculadoras evalúan funciones trascendentes.",
        ejemplos: ["e^x = 1 + x + x²/2! + x³/3! + ...\nsen x = x - x³/3! + x⁵/5! - ...\ncos x = 1 - x²/2! + x⁴/4! - ..."]
      },
      {
        numero: "4.7",
        titulo: "Representación de funciones mediante la serie de Taylor",
        texto: "Más allá de calcular la serie desde la definición, en la práctica se obtienen nuevas representaciones a partir de las conocidas, mediante sustitución, derivación o integración término a término.\n\nEse procedimiento ahorra mucho trabajo: en lugar de calcular infinitas derivadas, se manipula una serie ya establecida.\n\nEl uso típico en ingeniería es truncar la serie en unos pocos términos para obtener una aproximación polinomial manejable. La aproximación de seno de x por x para ángulos pequeños, que aparece en el estudio del péndulo, es exactamente eso.",
        ejemplos: ["De e^x se obtiene e^(-x²) sustituyendo:\ne^(-x²) = 1 - x² + x⁴/2! - x⁶/3! + ...", "Para x pequeño: sen x ≈ x,  cos x ≈ 1 - x²/2"]
      },
      {
        numero: "4.8",
        titulo: "Cálculo de integrales de funciones expresadas como serie de Taylor",
        texto: "Algunas funciones no tienen primitiva expresable con funciones elementales. El caso más citado es e elevado a menos x cuadrada, fundamental en probabilidad.\n\nLa salida consiste en representar la función como serie de Taylor e integrar término a término, lo cual es válido dentro del radio de convergencia. El resultado es una serie que puede truncarse para obtener el valor numérico con la precisión que se requiera.\n\nEsta técnica es la que conecta el cálculo simbólico con el cálculo numérico, y cierra el curso mostrando para qué sirvió todo lo anterior.",
        ejemplos: ["∫ de 0 a 1 de e^(-x²) dx\n= ∫ (1 - x² + x⁴/2 - x⁶/6 + ...) dx\n= 1 - 1/3 + 1/10 - 1/42 + ...\n≈ 0.7468"]
      },
    ]
  },
];

// -------------------------------------------------------------------------
// Localizar la asignatura ignorando acentos y mayúsculas, para no crear un
// documento duplicado si el nombre está escrito de otra forma.
// -------------------------------------------------------------------------
function normalizar(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const objetivo = normalizar(NOMBRE);
const candidatas = baseDatos.asignaturas.find({}).toArray()
  .filter(function (a) { return normalizar(a.nombre) === objetivo; });

print("==========================================================");
print("ANTES");
print("==========================================================");

if (candidatas.length === 0) {
  print("  No existe la asignatura. Se creará un documento nuevo.");
} else if (candidatas.length > 1) {
  print("  ATENCION: hay " + candidatas.length + " documentos con ese nombre.");
  candidatas.forEach(function (a) {
    print("    " + a._id + "   " + (a.temas || []).length + " temas");
  });
  print("  Se actualizara el primero. Elimina los sobrantes despues.");
} else {
  print("  _id:    " + candidatas[0]._id);
  print("  nombre: " + candidatas[0].nombre);
  print("  temas:  " + (candidatas[0].temas || []).length);
}
print("");

// -------------------------------------------------------------------------
// Escritura
// -------------------------------------------------------------------------
const filtro = candidatas.length > 0 ? { _id: candidatas[0]._id } : { nombre: NOMBRE };

let resultado = null;
try {
  resultado = baseDatos.asignaturas.updateOne(
    filtro,
    {
      $set: { nombre: NOMBRE, temas: temas, updated_at: ahora },
      $setOnInsert: { created_at: ahora }
    },
    { upsert: true }
  );
} catch (e) {
  print("LA ESCRITURA FUE RECHAZADA");
  print("Mensaje: " + e.message);
  print("");
  print("Si menciona validacion de esquema, la coleccion exige que cada tema");
  print("tenga numero, titulo, texto y subtemas, y cada subtema numero,");
  print("titulo, texto y ejemplos.");
}

if (resultado) {
  print("Coincidencias: " + resultado.matchedCount + " | Modificados: " + resultado.modifiedCount);
  if (resultado.upsertedId) print("Documento creado: " + resultado.upsertedId);
  print("");

  const doc = baseDatos.asignaturas.findOne(
    resultado.upsertedId ? { _id: resultado.upsertedId } : filtro
  );

  print("==========================================================");
  print("DESPUES");
  print("==========================================================");
  print("  nombre: " + doc.nombre);
  print("  temas:  " + doc.temas.length);

  let totalSub = 0;
  let sinTexto = 0;
  doc.temas.forEach(function (t) {
    const lista = t.subtemas || [];
    totalSub += lista.length;
    lista.forEach(function (s) {
      if (!s.texto || String(s.texto).trim() === "") sinTexto++;
    });
    print("    " + t.numero + ". " + t.titulo + "  [" + lista.length + " subtemas]");
  });

  print("");
  print("  Subtemas en total: " + totalSub + (sinTexto ? "   (" + sinTexto + " SIN TEXTO)" : ""));
  print("");
  print("Esperado: 4 temas y 31 subtemas, ninguno sin texto.");
  print("");
  print("Ultimo paso: en la carpeta frontend ejecuta");
  print("   php artisan optimize:clear");
}
