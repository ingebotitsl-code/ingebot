// =========================================================================
// IngeBot — ITS Lerdo
// Contenido académico de BARDOK
// Asignatura: Cálculo Vectorial (ACF-0904)
// Temario oficial del Tecnológico Nacional de México
//
// Resumen: 5 temas, 39 subtemas, todos con texto y ejemplos.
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
const NOMBRE = "Cálculo Vectorial";

const baseDatos = db.getSiblingDB(BASE);
const ahora = new Date();

print("Base de datos en uso: " + baseDatos.getName());
print("");

const temas = [
  {
    numero: "1",
    titulo: "Vectores en el espacio",
    texto: "El curso comienza extendiendo la geometría al espacio tridimensional mediante vectores. Un vector reúne magnitud y dirección en un solo objeto, lo que permite describir fuerzas, velocidades y posiciones con una notación compacta. Este tema construye el álgebra vectorial y la usa para describir rectas y planos.",
    subtemas: [
      {
        numero: "1.1",
        titulo: "Definición de un vector en el plano y en el espacio e interpretación geométrica",
        texto: "Un vector es una cantidad con magnitud y dirección, representada gráficamente por una flecha. En el plano se escribe con dos componentes y en el espacio con tres.\n\nSu magnitud, o norma, se obtiene con la raíz de la suma de los cuadrados de las componentes, que es el teorema de Pitágoras extendido.\n\nUn vector unitario tiene magnitud uno y sirve para indicar solo dirección; se obtiene dividiendo el vector entre su norma. Los vectores canónicos i, j y k apuntan en las direcciones de los ejes.\n\nConviene distinguir vector de punto: el punto es una posición, el vector es un desplazamiento y puede trasladarse sin cambiar.",
        ejemplos: ["v = (3, -4, 12)\n|v| = √(9 + 16 + 144) = 13\nUnitario: (3/13, -4/13, 12/13)"]
      },
      {
        numero: "1.2",
        titulo: "Álgebra vectorial y su geometría",
        texto: "La suma de vectores se hace componente a componente y tiene dos interpretaciones geométricas equivalentes: la regla del paralelogramo y la del triángulo, que consiste en colocar el segundo vector a partir del extremo del primero.\n\nLa resta equivale a sumar el opuesto, y el vector que resulta de restar dos posiciones apunta de una a la otra.\n\nMultiplicar por un escalar cambia la magnitud y, si el escalar es negativo, invierte el sentido. Dos vectores son paralelos si uno es múltiplo escalar del otro.",
        ejemplos: ["u = (1, 2, 3),  v = (4, 0, -1)\nu + v = (5, 2, 2)\n2u = (2, 4, 6)\nu - v = (-3, 2, 4)"]
      },
      {
        numero: "1.3",
        titulo: "Producto escalar y vectorial",
        texto: "PRODUCTO ESCALAR. Se obtiene sumando los productos de las componentes correspondientes y da como resultado un número, no un vector. También equivale al producto de las magnitudes por el coseno del ángulo entre ellos, lo que permite calcular ese ángulo. Si el producto escalar es cero, los vectores son perpendiculares. Es la base del cálculo del trabajo en física.\n\nPRODUCTO VECTORIAL. Solo está definido en el espacio y produce un vector perpendicular a los dos originales, con sentido dado por la regla de la mano derecha. Se calcula como un determinante de tres por tres. Su magnitud es el área del paralelogramo que forman los vectores, y si vale cero, son paralelos.\n\nLa diferencia esencial: el escalar mide cuánto se alinean, el vectorial mide cuánto se separan.",
        ejemplos: ["u = (1, 2, 3),  v = (4, 5, 6)\nu · v = 4 + 10 + 18 = 32\nu × v = (-3, 6, -3)\n\nComprobación: (u × v) · u = 0"]
      },
      {
        numero: "1.4",
        titulo: "Ecuación de la recta",
        texto: "Una recta en el espacio queda determinada por un punto y un vector director.\n\nForma vectorial: se parte del punto y se avanza un múltiplo del vector director.\nForma paramétrica: cada coordenada se expresa en función del parámetro t.\nForma simétrica: se despeja t de cada ecuación y se igualan; solo es válida si ninguna componente del director es cero.\n\nDos rectas pueden ser paralelas, cortarse o cruzarse sin tocarse. Esta última posibilidad, llamada rectas alabeadas, no existe en el plano y es una de las novedades del espacio tridimensional.",
        ejemplos: ["Por P(1, 2, 3) con dirección v = (2, -1, 4):\nParamétricas: x = 1 + 2t,  y = 2 - t,  z = 3 + 4t\nSimétrica: (x-1)/2 = (y-2)/(-1) = (z-3)/4"]
      },
      {
        numero: "1.5",
        titulo: "Ecuación del plano",
        texto: "Un plano queda determinado por un punto y un vector normal, que es perpendicular al plano.\n\nLa ecuación se obtiene exigiendo que el vector que une el punto conocido con cualquier punto del plano sea perpendicular al normal, es decir, que su producto escalar sea cero. Desarrollando se llega a la forma general Ax + By + Cz + D = 0, donde los coeficientes A, B y C son precisamente las componentes del normal.\n\nSi en vez del normal se conocen tres puntos, el normal se obtiene con el producto vectorial de dos vectores formados con ellos.",
        ejemplos: ["Plano por P(1, 0, 2) con normal n = (3, -1, 4):\n3(x - 1) - 1(y - 0) + 4(z - 2) = 0\n3x - y + 4z - 11 = 0"]
      },
      {
        numero: "1.6",
        titulo: "Aplicaciones",
        texto: "El álgebra vectorial resuelve problemas geométricos que serían engorrosos por otros medios.\n\nDistancia de un punto a un plano y de un punto a una recta, mediante proyecciones.\nÁngulo entre rectas, entre planos o entre recta y plano, con el producto escalar.\nÁrea de un triángulo, como la mitad de la magnitud del producto vectorial.\nVolumen de un paralelepípedo, mediante el triple producto escalar.\n\nEn ingeniería, estos resultados sustentan el análisis de fuerzas, el cálculo de momentos y los modelos geométricos usados en diseño asistido por computadora.",
        ejemplos: ["Área del triángulo con vértices A, B, C:\nÁrea = |AB × AC| / 2", "Volumen del paralelepípedo con aristas u, v, w:\nV = |u · (v × w)|"]
      },
    ]
  },
  {
    numero: "2",
    titulo: "Curvas planas, ecuaciones paramétricas y coordenadas polares",
    texto: "No toda curva se describe bien con una función de la forma y = f(x): una circunferencia, por ejemplo, no lo admite. Este tema introduce dos descripciones alternativas, las ecuaciones paramétricas y las coordenadas polares, y extiende a ellas las herramientas del cálculo.",
    subtemas: [
      {
        numero: "2.1",
        titulo: "Ecuaciones paramétricas de algunas curvas planas y su representación gráfica",
        texto: "En una descripción paramétrica, tanto x como y se expresan en función de un tercer parámetro, habitualmente t, que suele interpretarse como el tiempo.\n\nSu ventaja es doble: permite describir curvas que no son funciones, como la circunferencia, e incorpora el sentido de recorrido, información que la ecuación cartesiana no contiene.\n\nPara graficar se tabulan valores del parámetro. Para eliminarlo y obtener la forma cartesiana se despeja t de una ecuación y se sustituye en la otra, o se usan identidades cuando intervienen funciones trigonométricas.",
        ejemplos: ["Circunferencia: x = r·cos t,  y = r·sen t\nEliminando t: x² + y² = r²", "Cicloide: x = a(t - sen t),  y = a(1 - cos t)"]
      },
      {
        numero: "2.2",
        titulo: "Derivada de una curva en forma paramétrica",
        texto: "Para una curva dada en forma paramétrica, la pendiente se obtiene dividiendo la derivada de y respecto al parámetro entre la derivada de x respecto al parámetro, siempre que esta última no sea cero.\n\nPara la segunda derivada no basta con repetir la operación: hay que derivar respecto a t la primera derivada obtenida y volver a dividir entre dx/dt. Es un error frecuente derivar dos veces de forma directa.\n\nLos puntos donde dx/dt se anula corresponden a tangentes verticales, y donde se anula dy/dt, a tangentes horizontales.",
        ejemplos: ["x = t²,  y = t³\ndy/dx = 3t²/2t = 3t/2\n\nEn t = 2: pendiente 3"]
      },
      {
        numero: "2.3",
        titulo: "Tangentes a una curva",
        texto: "Con la pendiente obtenida en el subtema anterior se escribe la ecuación de la recta tangente en el punto correspondiente al valor del parámetro.\n\nEl procedimiento es: evaluar x e y en ese valor para obtener el punto, calcular dy/dx ahí, y aplicar la ecuación punto-pendiente.\n\nLos puntos donde ambas derivadas se anulan simultáneamente son singulares y la curva puede presentar ahí un pico o una cúspide, como ocurre en la cicloide.",
        ejemplos: ["x = t², y = t³ en t = 1\nPunto: (1, 1)\nPendiente: 3/2\nTangente: y - 1 = (3/2)(x - 1)"]
      },
      {
        numero: "2.4",
        titulo: "Área y longitud de arco",
        texto: "ÁREA. Para una curva paramétrica se integra y multiplicado por dx/dt respecto al parámetro, entre los valores que correspondan a los límites deseados.\n\nLONGITUD DE ARCO. Se integra la raíz de la suma de los cuadrados de ambas derivadas respecto al parámetro. La expresión proviene de aplicar Pitágoras a desplazamientos infinitesimales.\n\nConviene cuidar que el intervalo del parámetro recorra la curva una sola vez: si se repite, la longitud sale duplicada.",
        ejemplos: ["Longitud de la circunferencia x = cos t, y = sen t, con t de 0 a 2π:\nL = ∫ √(sen²t + cos²t) dt = ∫ dt = 2π"]
      },
      {
        numero: "2.5",
        titulo: "Curvas planas y graficación en coordenadas polares",
        texto: "En coordenadas polares un punto se localiza por su distancia al origen, r, y el ángulo θ respecto al eje positivo de las x.\n\nLa conversión a cartesianas usa el coseno y el seno; la inversa, el teorema de Pitágoras y la tangente inversa, cuidando el cuadrante.\n\nLas curvas polares clásicas tienen formas que no se describen cómodamente en cartesianas: la rosa, la cardioide, la lemniscata y la espiral. Para graficarlas se tabula r en función de θ y se traza punto por punto.",
        ejemplos: ["Cardioide: r = 1 + cos θ\nRosa de cuatro pétalos: r = cos(2θ)\nEspiral de Arquímedes: r = θ", "Conversión: x = r·cos θ,  y = r·sen θ"]
      },
      {
        numero: "2.6",
        titulo: "Cálculo en coordenadas polares",
        texto: "ÁREA. El área de una región polar se calcula integrando la mitad del cuadrado de r respecto al ángulo. La fórmula proviene de sumar sectores circulares infinitesimales, no rectángulos, que es la diferencia esencial con el caso cartesiano.\n\nLONGITUD DE ARCO. Se integra la raíz de r al cuadrado más el cuadrado de su derivada respecto al ángulo.\n\nPENDIENTE. Se obtiene convirtiendo a paramétricas con el ángulo como parámetro y aplicando la regla del tema anterior.\n\nEl punto delicado es determinar bien los límites de integración: conviene identificar para qué ángulos se recorre exactamente una vez la región de interés.",
        ejemplos: ["Área de un pétalo de r = cos(2θ):\nA = (1/2)∫ de -π/4 a π/4 de cos²(2θ) dθ = π/8"]
      },
    ]
  },
  {
    numero: "3",
    titulo: "Funciones vectoriales de una variable real",
    texto: "Una función vectorial asigna a cada número real un vector, y su gráfica es una curva en el espacio. Con ellas se describe el movimiento: la posición en cada instante, y derivando, la velocidad y la aceleración. Este tema extiende el cálculo diferencial e integral a este tipo de funciones.",
    subtemas: [
      {
        numero: "3.1",
        titulo: "Definición de función vectorial de una variable real",
        texto: "Una función vectorial toma un número real y devuelve un vector, cuyas componentes son funciones escalares del mismo parámetro.\n\nSu dominio es la intersección de los dominios de las componentes. Su gráfica es la curva que describe el extremo del vector al variar el parámetro.\n\nLa relación con el tema anterior es directa: una función vectorial es, esencialmente, una curva paramétrica escrita en notación vectorial, y esa notación es la que facilita extenderle el cálculo.",
        ejemplos: ["r(t) = (cos t, sen t, t)\nEs una hélice: gira en el plano xy mientras asciende en z."]
      },
      {
        numero: "3.2",
        titulo: "Límites y continuidad de una función vectorial",
        texto: "El límite de una función vectorial se calcula componente a componente: existe si y solo si existen los límites de todas sus componentes.\n\nLa continuidad se define igual: la función es continua en un punto cuando lo son todas sus componentes.\n\nEsta es la característica más cómoda del tema: todo el cálculo vectorial de una variable se reduce a aplicar lo ya conocido a cada componente por separado.",
        ejemplos: ["lím(t→0) (sen t/t, t² + 1, e^t) = (1, 1, 1)"]
      },
      {
        numero: "3.3",
        titulo: "Derivada de una función vectorial",
        texto: "Se deriva componente a componente. La derivada se interpreta como el vector tangente a la curva, y si el parámetro es el tiempo, como el vector velocidad. Su magnitud es la rapidez.\n\nLa segunda derivada es el vector aceleración.\n\nLas reglas de derivación se conservan con una advertencia: para el producto escalar y el vectorial existen reglas del producto análogas, pero en el caso del producto vectorial hay que respetar el orden de los factores, porque no es conmutativo.",
        ejemplos: ["r(t) = (t², sen t, e^t)\nr'(t) = (2t, cos t, e^t)\nr''(t) = (2, -sen t, e^t)"]
      },
      {
        numero: "3.4",
        titulo: "Integración de funciones vectoriales",
        texto: "También se integra componente a componente. La constante de integración es ahora un vector constante, no un número.\n\nSu uso más común es reconstruir el movimiento: integrando la aceleración se obtiene la velocidad, y integrando esta, la posición. En cada paso se requiere una condición inicial para determinar el vector constante.\n\nEs el procedimiento habitual en problemas de balística y de movimiento bajo fuerzas conocidas.",
        ejemplos: ["a(t) = (0, 0, -9.8),  v(0) = (10, 0, 5)\nv(t) = (10, 0, 5 - 9.8t)\nr(t) = (10t, 0, 5t - 4.9t²) + r(0)"]
      },
      {
        numero: "3.5",
        titulo: "Longitud de arco",
        texto: "La longitud de la curva descrita por una función vectorial se obtiene integrando la magnitud de su derivada entre los valores del parámetro.\n\nSi el parámetro es el tiempo, esa magnitud es la rapidez, de modo que la longitud recorrida es la integral de la rapidez. La interpretación física coincide con la geométrica.\n\nExiste además la parametrización por longitud de arco, en la que el parámetro es la distancia recorrida. Tiene la propiedad de que la derivada es siempre unitaria, lo que simplifica las fórmulas de los subtemas siguientes.",
        ejemplos: ["Hélice r(t) = (cos t, sen t, t), de t = 0 a 2π\n|r'(t)| = √(sen²t + cos²t + 1) = √2\nL = 2π√2"]
      },
      {
        numero: "3.6",
        titulo: "Vectores tangente, normal y binormal",
        texto: "En cada punto de una curva se define un sistema de referencia propio, formado por tres vectores unitarios mutuamente perpendiculares.\n\nEl tangente unitario T apunta en la dirección del movimiento y se obtiene normalizando la derivada.\n\nEl normal principal N apunta hacia donde la curva se dobla y se obtiene normalizando la derivada de T.\n\nEl binormal B es el producto vectorial de T por N y completa el triedro.\n\nEste sistema, llamado triedro de Frenet, viaja con la partícula y es la base para analizar la curvatura y descomponer la aceleración en sus componentes tangencial y normal.",
        ejemplos: ["Para la hélice r(t) = (cos t, sen t, t):\nT = (-sen t, cos t, 1)/√2\nN = (-cos t, -sen t, 0)\nB = T × N"]
      },
      {
        numero: "3.7",
        titulo: "Curvatura",
        texto: "La curvatura mide qué tan rápido cambia de dirección una curva. Una recta tiene curvatura cero y una circunferencia tiene curvatura constante igual al inverso de su radio.\n\nSe calcula como la magnitud del producto vectorial de la primera y la segunda derivada, dividida entre el cubo de la magnitud de la primera.\n\nEl radio de curvatura es su inverso y corresponde al radio de la circunferencia que mejor se ajusta a la curva en ese punto. Tiene aplicación directa en el diseño de carreteras y vías férreas, donde determina la velocidad máxima segura en una curva.",
        ejemplos: ["Circunferencia de radio 5: κ = 1/5\nRecta: κ = 0\n\nPara r(t): κ = |r' × r''| / |r'|³"]
      },
      {
        numero: "3.8",
        titulo: "Aplicaciones",
        texto: "La aplicación principal es el análisis del movimiento en el espacio.\n\nLa aceleración se descompone en dos componentes con significado físico claro: la tangencial, que modifica la rapidez, y la normal, que modifica la dirección. Un vehículo que toma una curva a velocidad constante tiene componente tangencial nula pero normal distinta de cero, y esa es la que se siente como fuerza centrífuga.\n\nOtras aplicaciones incluyen el estudio de trayectorias de proyectiles, el movimiento planetario y el diseño de trayectorias en robótica.",
        ejemplos: ["a = aT·T + aN·N\naT = d|v|/dt  (cambia la rapidez)\naN = κ·|v|²  (cambia la dirección)"]
      },
    ]
  },
  {
    numero: "4",
    titulo: "Funciones reales de varias variables",
    texto: "Hasta aquí las funciones dependían de una sola variable. En ingeniería lo normal es lo contrario: la temperatura depende de la posición, el costo de varios insumos, la presión de volumen y temperatura. Este tema extiende el cálculo diferencial a funciones de varias variables.",
    subtemas: [
      {
        numero: "4.1",
        titulo: "Definición de una función de varias variables",
        texto: "Una función de varias variables asigna un número real a cada punto de una región del plano o del espacio. Por ejemplo, una función de dos variables toma un par de valores y devuelve uno solo.\n\nEl dominio es la región del plano donde la expresión tiene sentido, y suele representarse gráficamente sombreando esa región. Determinarlo correctamente es la primera dificultad del tema, porque ahora es un conjunto bidimensional y no un intervalo.",
        ejemplos: ["f(x, y) = √(9 - x² - y²)\nDominio: x² + y² ≤ 9, el disco de radio 3.\nRango: [0, 3]"]
      },
      {
        numero: "4.2",
        titulo: "Gráfica de una función de varias variables. Curvas y superficies de nivel",
        texto: "La gráfica de una función de dos variables es una superficie en el espacio tridimensional.\n\nComo dibujarla a mano es difícil, se recurre a las curvas de nivel: se iguala la función a una constante y se grafica la curva resultante en el plano. Al variar la constante se obtiene una familia de curvas que describe el relieve de la superficie.\n\nEs exactamente el principio de los mapas topográficos, donde cada línea une puntos de igual altitud, y de las isotermas en los mapas del clima. Para funciones de tres variables el análogo son las superficies de nivel.",
        ejemplos: ["f(x, y) = x² + y²  (paraboloide)\nCurvas de nivel: x² + y² = k\nSon circunferencias concéntricas de radio √k."]
      },
      {
        numero: "4.3",
        titulo: "Límite y continuidad de una función de varias variables",
        texto: "El límite exige que la función se aproxime al mismo valor sin importar la trayectoria por la que se llegue al punto. Esa es la diferencia esencial con una variable, donde solo había dos direcciones posibles.\n\nEn el plano hay infinitas trayectorias, por lo que demostrar que un límite existe es difícil, pero demostrar que no existe es sencillo: basta encontrar dos caminos que den resultados distintos. El método habitual consiste en aproximarse a lo largo de los ejes y de rectas de distinta pendiente.\n\nLa continuidad se define igual que antes: el límite debe existir y coincidir con el valor de la función.",
        ejemplos: ["f(x, y) = xy/(x² + y²) en el origen\nPor y = 0: el límite es 0\nPor y = x: el límite es 1/2\nNo existe el límite."]
      },
      {
        numero: "4.4",
        titulo: "Derivadas parciales",
        texto: "Una derivada parcial mide cómo cambia la función cuando varía una sola de las variables, manteniendo las demás fijas.\n\nEn la práctica se deriva de forma habitual tratando las otras variables como constantes. Esa es toda la técnica, y por eso el tema resulta accesible: no requiere reglas nuevas.\n\nSu interpretación geométrica es la pendiente de la superficie en la dirección del eje correspondiente. En ingeniería mide la sensibilidad del resultado ante la variación de un solo factor.",
        ejemplos: ["f(x, y) = x³y² + 4y\n∂f/∂x = 3x²y²\n∂f/∂y = 2x³y + 4"]
      },
      {
        numero: "4.5",
        titulo: "Incrementos y diferenciales",
        texto: "El incremento es el cambio real de la función al variar las entradas. El diferencial total es su aproximación lineal: la suma de cada derivada parcial multiplicada por el cambio en su variable.\n\nSu utilidad principal en ingeniería es estimar la propagación de errores. Si varias magnitudes se miden con cierta incertidumbre, el diferencial total indica cuánto se acumula en el resultado calculado a partir de ellas.\n\nGeométricamente, el diferencial corresponde a moverse sobre el plano tangente en lugar de sobre la superficie.",
        ejemplos: ["f(x, y) = xy\ndf = y·dx + x·dy\n\nSi x = 10 ± 0.1 y y = 5 ± 0.2:\ndf = 5(0.1) + 10(0.2) = 2.5"]
      },
      {
        numero: "4.6",
        titulo: "Regla de la cadena y derivada implícita",
        texto: "REGLA DE LA CADENA. Cuando las variables dependen a su vez de otros parámetros, la derivada se obtiene sumando las contribuciones de cada camino: por cada variable intermedia se multiplica la parcial correspondiente por la derivada de esa variable, y se suman todos los términos.\n\nConviene dibujar el diagrama de dependencias antes de escribir la fórmula: cada rama del diagrama es un sumando, y así no se omite ninguno.\n\nDERIVACIÓN IMPLÍCITA. Si una ecuación relaciona x e y sin despejar, la derivada se obtiene como el cociente negativo de las parciales respecto a x y respecto a y.",
        ejemplos: ["z = x² + y², con x = t², y = sen t\ndz/dt = 2x(2t) + 2y(cos t)\n= 4t³ + 2·sen t·cos t"]
      },
      {
        numero: "4.7",
        titulo: "Derivadas parciales de orden superior",
        texto: "Derivar una parcial produce una parcial de segundo orden. Para una función de dos variables hay cuatro: dos puras y dos mixtas, según el orden en que se derive.\n\nEl teorema de Clairaut establece que si las parciales mixtas son continuas, entonces son iguales, de modo que el orden de derivación no altera el resultado. Esto sirve además para verificar cálculos: si salen distintas, hay un error.\n\nLas parciales de segundo orden son las que determinan la naturaleza de los puntos críticos en el subtema siguiente.",
        ejemplos: ["f(x, y) = x³y²\nf_xx = 6xy²\nf_yy = 2x³\nf_xy = f_yx = 6x²y"]
      },
      {
        numero: "4.8",
        titulo: "Derivada direccional y gradiente",
        texto: "La derivada direccional mide la razón de cambio en una dirección arbitraria, no solo a lo largo de los ejes. Se calcula como el producto escalar del gradiente por el vector unitario de esa dirección.\n\nEl gradiente es el vector formado por todas las derivadas parciales y tiene dos propiedades notables: apunta en la dirección de máximo crecimiento de la función, y su magnitud es esa razón máxima de cambio.\n\nAdemás, el gradiente es perpendicular a las curvas de nivel. Esa propiedad es la que explica por qué el agua baja perpendicular a las curvas de nivel en un mapa topográfico, y es la base de los métodos de optimización numérica.",
        ejemplos: ["f(x, y) = x² + 3y²\n∇f = (2x, 6y)\nEn (1, 2): ∇f = (2, 12)\nMáximo crecimiento en esa dirección, con razón √148"]
      },
      {
        numero: "4.9",
        titulo: "Valores extremos de funciones de varias variables",
        texto: "Los puntos críticos son aquellos donde el gradiente se anula, es decir, donde todas las parciales valen cero.\n\nPara clasificarlos se usa el criterio del discriminante, que combina las parciales de segundo orden. Si el discriminante es positivo y la parcial pura respecto a x también, hay mínimo; si es positivo y esa parcial es negativa, hay máximo; si el discriminante es negativo, se trata de un punto silla, que no tiene análogo en una variable y es la novedad del tema; y si vale cero, el criterio no decide.\n\nPara optimización con restricciones existe el método de los multiplicadores de Lagrange.",
        ejemplos: ["f(x, y) = x² - y² tiene un punto crítico en (0, 0).\nD = (2)(-2) - 0 = -4 < 0\nEs un punto silla: mínimo en una dirección, máximo en otra."]
      },
    ]
  },
  {
    numero: "5",
    titulo: "Integración múltiple",
    texto: "El tema final extiende la integral a funciones de varias variables y cierra el curso con los grandes teoremas del cálculo vectorial. Con integrales dobles y triples se calculan áreas, volúmenes, masas y centros de gravedad; con integrales de línea y los teoremas finales se analiza el comportamiento de los campos vectoriales.",
    subtemas: [
      {
        numero: "5.1",
        titulo: "Cálculo de áreas e integrales dobles",
        texto: "La integral doble extiende la idea de la integral simple a dos dimensiones: en lugar de sumar rectángulos bajo una curva, se suman prismas sobre una región del plano.\n\nSi la función es constante e igual a uno, la integral doble devuelve el área de la región. Si es positiva, devuelve el volumen bajo la superficie.\n\nEl trabajo principal de este tema no es integrar, sino describir correctamente la región de integración y traducirla a límites.",
        ejemplos: ["Área de la región entre y = x² y y = x:\nA = ∫ de 0 a 1 ∫ de x² a x dy dx = 1/6"]
      },
      {
        numero: "5.2",
        titulo: "Integrales iteradas",
        texto: "Una integral doble se calcula resolviendo dos integrales simples sucesivas: primero respecto a una variable, tratando la otra como constante, y después respecto a la segunda.\n\nLos límites interiores pueden depender de la variable exterior; los exteriores deben ser siempre constantes. Equivocarse en esto es el error más común del tema.\n\nEl teorema de Fubini permite intercambiar el orden de integración cuando la función es continua. Cambiar el orden a veces convierte una integral imposible en una sencilla, por lo que conviene considerarlo siempre.",
        ejemplos: ["∫ de 0 a 1 ∫ de 0 a x de (x + y) dy dx\nInterior: xy + y²/2, evaluada de 0 a x = (3/2)x²\nExterior: ∫ (3/2)x² dx = 1/2"]
      },
      {
        numero: "5.3",
        titulo: "Integral doble en coordenadas rectangulares",
        texto: "Es el caso básico, con la región descrita mediante desigualdades sobre x e y.\n\nLas regiones se clasifican en dos tipos. En las de tipo I, x varía entre constantes y y entre dos funciones de x. En las de tipo II ocurre lo contrario.\n\nEl procedimiento recomendado es dibujar siempre la región antes de plantear los límites. Intentar deducirlos sin el dibujo es la causa principal de errores en este tema.",
        ejemplos: ["Región bajo y = x², con x de 0 a 2:\n∫ de 0 a 2 ∫ de 0 a x² f(x,y) dy dx"]
      },
      {
        numero: "5.4",
        titulo: "Integral doble en coordenadas polares",
        texto: "Cuando la región es circular o tiene simetría respecto al origen, las coordenadas polares simplifican enormemente los límites.\n\nAl cambiar de coordenadas aparece un factor adicional: el diferencial de área se convierte en r dr dθ. Olvidar esa r es el error más frecuente del subtema, y produce resultados incorrectos aunque todo lo demás esté bien.\n\nEse factor no es arbitrario: proviene del jacobiano de la transformación y refleja que los elementos de área en polares crecen al alejarse del origen.",
        ejemplos: ["Área del círculo de radio a:\n∫ de 0 a 2π ∫ de 0 a a de r dr dθ\n= ∫ (a²/2) dθ = πa²"]
      },
      {
        numero: "5.5",
        titulo: "Integral triple en coordenadas rectangulares. Volumen",
        texto: "La integral triple extiende el procedimiento a regiones del espacio, y se resuelve como tres integrales iteradas.\n\nCon la función igual a uno se obtiene el volumen de la región. Con una función de densidad se obtiene la masa, y con momentos apropiados, el centro de masa y los momentos de inercia, que son cantidades de uso constante en ingeniería mecánica y civil.\n\nComo en el caso doble, la dificultad está en describir la región y elegir un orden de integración conveniente.",
        ejemplos: ["Volumen del tetraedro limitado por x + y + z = 1 y los planos coordenados:\nV = ∫∫∫ dz dy dx = 1/6"]
      },
      {
        numero: "5.6",
        titulo: "Integral triple en coordenadas cilíndricas y esféricas",
        texto: "CILÍNDRICAS. Combinan las polares del plano con la altura z. Su diferencial de volumen incorpora el factor r. Convienen para cilindros, conos y cualquier sólido con simetría axial.\n\nESFÉRICAS. Localizan el punto por su distancia al origen y dos ángulos. Su diferencial de volumen incorpora el factor rho al cuadrado por el seno del ángulo polar. Convienen para esferas y regiones limitadas por conos.\n\nElegir bien el sistema de coordenadas puede reducir una integral intratable a una inmediata, y es la decisión más importante al plantear estos problemas.",
        ejemplos: ["Volumen de la esfera de radio a en esféricas:\n∫ de 0 a 2π ∫ de 0 a π ∫ de 0 a a de ρ²·sen φ dρ dφ dθ\n= (4/3)πa³"]
      },
      {
        numero: "5.7",
        titulo: "Campos vectoriales",
        texto: "Un campo vectorial asigna un vector a cada punto del plano o del espacio. Describe situaciones donde cada posición tiene asociada una magnitud con dirección: velocidad de un fluido, fuerza gravitacional, campo eléctrico o magnético.\n\nSe representa gráficamente dibujando una flecha en cada punto de una malla.\n\nUn campo es conservativo si proviene del gradiente de una función escalar, llamada función potencial. Estos campos tienen una propiedad notable que se detalla en el subtema siguiente, y en el plano se reconocen verificando una condición sencilla sobre las parciales cruzadas.",
        ejemplos: ["F(x, y) = (y, x) es conservativo: proviene de f(x,y) = xy\nF(x, y) = (-y, x) no lo es: describe una rotación."]
      },
      {
        numero: "5.8",
        titulo: "La integral de línea",
        texto: "La integral de línea calcula la acumulación de una función a lo largo de una curva, en lugar de sobre un intervalo.\n\nSu interpretación física más común es el trabajo realizado por un campo de fuerzas al mover una partícula a lo largo de una trayectoria.\n\nEl resultado clave es que, si el campo es conservativo, la integral de línea depende únicamente de los puntos inicial y final, no de la trayectoria seguida, y se calcula como la diferencia del potencial entre ambos extremos. En consecuencia, a lo largo de una curva cerrada vale cero. Eso es exactamente lo que ocurre con la fuerza gravitacional.",
        ejemplos: ["Si F = ∇f, entonces:\n∫ de C de F·dr = f(B) - f(A)\n\nPara una curva cerrada, el resultado es 0."]
      },
      {
        numero: "5.9",
        titulo: "Divergencia, rotacional, interpretación geométrica y física",
        texto: "DIVERGENCIA. Es un escalar que mide cuánto se expande o se comprime un campo en un punto. Positiva indica una fuente, negativa un sumidero, y cero un campo incompresible. En mecánica de fluidos, divergencia nula significa que no se crea ni se destruye materia.\n\nROTACIONAL. Es un vector que mide la tendencia del campo a girar alrededor de un punto. Si una rueda de paletas colocada en el flujo giraría, el rotacional no es cero.\n\nEl resultado que conecta con lo anterior: un campo es conservativo si y solo si su rotacional es nulo. Es el criterio práctico para verificarlo.",
        ejemplos: ["F = (x, y, z)\ndiv F = 1 + 1 + 1 = 3  (fuente)\nrot F = (0, 0, 0)  (conservativo)"]
      },
      {
        numero: "5.10",
        titulo: "Teoremas de integrales. Aplicaciones",
        texto: "Los tres teoremas finales generalizan el teorema fundamental del cálculo a dimensiones superiores, y todos expresan la misma idea: lo que ocurre en el interior de una región queda determinado por lo que sucede en su frontera.\n\nTEOREMA DE GREEN. Relaciona una integral de línea sobre una curva cerrada del plano con una integral doble sobre la región que encierra.\n\nTEOREMA DE STOKES. Es su versión en el espacio: relaciona la integral de línea sobre una curva cerrada con la integral del rotacional sobre una superficie que la tenga como borde.\n\nTEOREMA DE LA DIVERGENCIA. Relaciona el flujo a través de una superficie cerrada con la integral de la divergencia en el volumen encerrado.\n\nSus aplicaciones son centrales en ingeniería: las ecuaciones de Maxwell del electromagnetismo se formulan con ellos, igual que las ecuaciones de conservación en mecánica de fluidos y en transferencia de calor.",
        ejemplos: ["Teorema de Green: ∮ P dx + Q dy = ∬ (∂Q/∂x - ∂P/∂y) dA", "Teorema de la divergencia: ∯ F·n dS = ∭ div F dV"]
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
  print("Esperado: 5 temas y 39 subtemas, ninguno sin texto.");
  print("");
  print("Ultimo paso: en la carpeta frontend ejecuta");
  print("   php artisan optimize:clear");
}
