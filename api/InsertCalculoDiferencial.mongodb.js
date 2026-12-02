// =========================================================================
// IngeBot — ITS Lerdo
// Contenido académico de BARDOK
// Asignatura: Cálculo Diferencial (ACF-0901)
// Temario oficial del Tecnológico Nacional de México
//
// Resumen: 4 temas, 37 subtemas, todos con texto y ejemplos.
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
const NOMBRE = "Cálculo Diferencial";

const baseDatos = db.getSiblingDB(BASE);
const ahora = new Date();

print("Base de datos en uso: " + baseDatos.getName());
print("");

const temas = [
  {
    numero: "1",
    titulo: "Funciones",
    texto: "El curso arranca con el concepto de función, que es el objeto sobre el que trabajará todo el cálculo. Antes de derivar hay que saber qué se deriva: una regla que asigna a cada entrada una única salida. Este tema construye ese concepto desde los números reales, recorre los tipos de función más usados en ingeniería y cierra con la modelación de fenómenos reales como funciones.",
    subtemas: [
      {
        numero: "1.1",
        titulo: "Los números reales y sus subconjuntos",
        texto: "Los números reales son el conjunto sobre el que se define el cálculo. Se organizan en subconjuntos encajados: los naturales (1, 2, 3...), los enteros (que agregan el cero y los negativos), los racionales (todo lo que se escribe como cociente de enteros) y los irracionales (los que no admiten esa forma, como la raíz de 2 o pi). La unión de racionales e irracionales forma los reales.\n\nLa propiedad que importa para el cálculo es la completitud: los reales no tienen huecos. Esa continuidad es lo que permite hablar de límites y, más adelante, de derivadas.",
        ejemplos: ["Naturales ⊂ Enteros ⊂ Racionales ⊂ Reales\nIrracionales ⊂ Reales\n\n0.5 es racional (1/2); π no lo es."]
      },
      {
        numero: "1.2",
        titulo: "Intervalos en los reales y su representación gráfica",
        texto: "Un intervalo es un subconjunto de los reales formado por todos los números entre dos extremos. Se clasifican según incluyan o no esos extremos.\n\nCerrado [a, b]: incluye ambos extremos; en la recta se dibuja con corchetes o puntos rellenos.\nAbierto (a, b): no incluye ninguno; se dibuja con paréntesis o puntos huecos.\nSemiabiertos [a, b) y (a, b]: incluyen solo uno.\nInfinitos: (a, ∞), (-∞, b]. El infinito nunca se encierra con corchete, porque no es un número.\n\nLos intervalos son la notación con la que se expresan dominios y rangos durante todo el curso.",
        ejemplos: ["x ≥ 3  se escribe  [3, ∞)\n-2 < x ≤ 5  se escribe  (-2, 5]"]
      },
      {
        numero: "1.3",
        titulo: "Definiciones básicas: variable, relación, función, dominio y rango",
        texto: "Una variable independiente es la que se elige libremente, normalmente x; la dependiente es la que resulta, normalmente y.\n\nUna relación es cualquier correspondencia entre dos conjuntos. Una función es una relación con una condición adicional: a cada valor de entrada le corresponde exactamente una salida. Esa es toda la diferencia, y es la que verifica la prueba de la recta vertical: si una vertical corta la gráfica en más de un punto, no es función.\n\nEl dominio es el conjunto de entradas válidas; el rango, el de salidas que efectivamente se producen.",
        ejemplos: ["f(x) = 1/(x - 2)\nDominio: todos los reales salvo x = 2, porque ahí se anularía el denominador.", "x² + y² = 9 es una relación, no una función: para x = 0 hay dos valores de y, 3 y -3."]
      },
      {
        numero: "1.4",
        titulo: "Función real de variable real y sus distintas representaciones",
        texto: "Una misma función admite cuatro representaciones y conviene moverse entre ellas con soltura.\n\nAnalítica: la fórmula, f(x) = 2x + 1.\nNumérica: una tabla de pares de valores.\nGráfica: la curva en el plano cartesiano.\nVerbal: la descripción en palabras, por ejemplo el doble de un número más uno.\n\nEn problemas de ingeniería los datos suelen llegar en forma numérica o verbal, y el trabajo consiste en obtener la forma analítica para poder derivar.",
        ejemplos: ["Verbal: el costo es de 50 pesos fijos más 8 por pieza.\nAnalítica: C(x) = 50 + 8x\nNumérica: C(0)=50, C(1)=58, C(2)=66"]
      },
      {
        numero: "1.5",
        titulo: "Funciones algebraicas: polinomiales y racionales",
        texto: "Una función polinomial es una suma de potencias enteras no negativas de x con coeficientes reales. Su dominio son todos los reales y su gráfica no tiene cortes ni saltos. El grado determina su forma general: grado 1 es recta, grado 2 parábola, grado 3 cúbica.\n\nUna función racional es el cociente de dos polinomios. Su dominio excluye los valores que anulan el denominador, y en esos puntos suele aparecer una asíntota vertical. Son la primera fuente de discontinuidades del curso.",
        ejemplos: ["Polinomial: f(x) = 3x³ - 2x + 5, dominio ℝ\nRacional: g(x) = (x + 1)/(x - 4), dominio ℝ \\ {4}"]
      },
      {
        numero: "1.6",
        titulo: "Funciones trascendentes: trigonométricas, logarítmicas y exponenciales",
        texto: "Son las que no se obtienen con operaciones algebraicas finitas.\n\nTrigonométricas: seno y coseno tienen dominio real y rango [-1, 1], con periodo 2π. La tangente se indefine donde el coseno vale cero.\n\nExponenciales: f(x) = aˣ con a positivo y distinto de 1. Dominio real, rango positivo, nunca tocan el eje x.\n\nLogarítmicas: son las inversas de las exponenciales. Dominio solo positivo, rango real.\n\nEl número e y el logaritmo natural aparecerán constantemente al derivar, por eso conviene familiarizarse ahora.",
        ejemplos: ["sen(0) = 0,  cos(0) = 1\ne⁰ = 1,  ln(1) = 0\nln(x) solo existe para x > 0"]
      },
      {
        numero: "1.7",
        titulo: "Funciones definidas por partes",
        texto: "Una función definida por partes usa reglas distintas según el intervalo en que caiga la entrada. Son frecuentes en ingeniería: tarifas escalonadas, señales que cambian de comportamiento, impuestos por tramos.\n\nAl evaluarlas hay que identificar primero a qué intervalo pertenece el valor y aplicar solo la regla correspondiente. Su interés para el curso es que los puntos donde cambia la regla son candidatos naturales a discontinuidad, tema que se estudia en la unidad siguiente.",
        ejemplos: ["f(x) = { x²      si x < 0\n         { 2x + 1  si x ≥ 0\n\nf(-3) = 9   (primera regla)\nf(2)  = 5   (segunda regla)"]
      },
      {
        numero: "1.8",
        titulo: "Operaciones con funciones",
        texto: "Las funciones se combinan como los números, con una advertencia sobre el dominio.\n\nAdición, sustracción y multiplicación: se opera término a término y el dominio del resultado es la intersección de los dominios.\n\nDivisión: igual, pero además hay que excluir los valores donde el divisor se anula.\n\nComposición: (f ∘ g)(x) = f(g(x)). Primero actúa g y su resultado entra en f. El orden importa: la composición no es conmutativa. Su dominio exige que x esté en el dominio de g y que g(x) esté en el de f.\n\nLa composición es la operación más relevante del tema, porque es la base de la regla de la cadena.",
        ejemplos: ["f(x) = x²,  g(x) = x + 3\n(f ∘ g)(x) = (x + 3)²\n(g ∘ f)(x) = x² + 3\nNo son iguales."]
      },
      {
        numero: "1.9",
        titulo: "Transformaciones rígidas y no rígidas",
        texto: "Permiten obtener la gráfica de una función nueva a partir de una conocida, sin tabular.\n\nRígidas: conservan la forma y solo mueven la gráfica. f(x) + c la sube c unidades; f(x) - c la baja; f(x + c) la desplaza c a la izquierda; f(x - c), c a la derecha. Conviene notar que el desplazamiento horizontal va al revés de lo que sugiere el signo.\n\nNo rígidas: cambian la forma. a·f(x) con a mayor que 1 estira verticalmente; entre 0 y 1 comprime. Un signo negativo refleja respecto al eje correspondiente.",
        ejemplos: ["Partiendo de f(x) = x²:\n(x - 2)² + 3  es la parábola movida 2 a la derecha y 3 arriba.\n-x² es la misma parábola reflejada hacia abajo."]
      },
      {
        numero: "1.10",
        titulo: "Funciones pares, impares y ni par ni impar",
        texto: "Una función es par si f(-x) = f(x); su gráfica es simétrica respecto al eje y. Es impar si f(-x) = -f(x); su gráfica es simétrica respecto al origen. Si no cumple ninguna de las dos, no es par ni impar, que es el caso más común.\n\nLa prueba es directa: se sustituye -x y se compara con la función original. Reconocer la simetría ahorra trabajo al graficar, porque basta con analizar la mitad del dominio.",
        ejemplos: ["f(x) = x⁴ - 2x²  →  f(-x) = x⁴ - 2x² = f(x), es par\ng(x) = x³  →  g(-x) = -x³ = -g(x), es impar\nh(x) = x² + x  →  no cumple ninguna"]
      },
      {
        numero: "1.11",
        titulo: "Función inyectiva, suprayectiva y biyectiva",
        texto: "Inyectiva: entradas distintas producen salidas distintas. Gráficamente lo verifica la prueba de la recta horizontal: ninguna horizontal debe cortar la gráfica más de una vez.\n\nSuprayectiva: todo elemento del codominio es alcanzado, es decir, el rango coincide con el codominio.\n\nBiyectiva: cumple ambas. Es la condición que una función debe satisfacer para tener inversa, de ahí la importancia del subtema.",
        ejemplos: ["f(x) = x³ es biyectiva en los reales: tiene inversa.\ng(x) = x² no es inyectiva en los reales, porque g(2) = g(-2) = 4.\nRestringida a x ≥ 0 sí lo es."]
      },
      {
        numero: "1.12",
        titulo: "La función inversa",
        texto: "La función inversa deshace lo que hace la original: si f lleva a a b, su inversa lleva b a a. Solo existe si la función es biyectiva.\n\nPara obtenerla se despeja x en términos de y y después se intercambian los nombres de las variables. Gráficamente, la inversa es la reflexión de la función respecto a la recta y = x.\n\nCuidado con la notación: el exponente -1 aquí indica inversa, no recíproco. La inversa de f no es 1/f.",
        ejemplos: ["f(x) = 2x + 6\ny = 2x + 6  →  x = (y - 6)/2\nf⁻¹(x) = (x - 6)/2\n\nComprobación: f(f⁻¹(x)) = x"]
      },
      {
        numero: "1.13",
        titulo: "La función implícita",
        texto: "Una función está en forma explícita cuando y aparece despejada, y = f(x). Está en forma implícita cuando la relación entre x e y se expresa como una ecuación donde y no está despejada.\n\nMuchas curvas importantes solo admiten forma implícita, o despejarlas produce expresiones incómodas. Por eso existe la derivación implícita, que se estudia en el tema 3 y permite derivar sin despejar.",
        ejemplos: ["Explícita:  y = √(9 - x²)\nImplícita:  x² + y² = 9\n\nLa segunda describe la circunferencia completa; la primera, solo la mitad superior."]
      },
      {
        numero: "1.14",
        titulo: "Formulación de funciones como modelos matemáticos en diferentes contextos",
        texto: "Modelar es traducir un enunciado a una expresión matemática. El procedimiento habitual tiene cuatro pasos: identificar qué cantidad se quiere describir, nombrar las variables, escribir la relación entre ellas y declarar el dominio que tiene sentido en el contexto.\n\nEse último paso es el que más se olvida y el que más importa en ingeniería: una longitud no puede ser negativa y el número de piezas producidas no puede ser fraccionario.",
        ejemplos: ["Un terreno rectangular tiene 100 m de perímetro.\nSi un lado mide x, el otro mide 50 - x.\nÁrea: A(x) = x(50 - x)\nDominio con sentido físico: 0 < x < 50"]
      },
      {
        numero: "1.15",
        titulo: "Modelación de fenómenos como funciones",
        texto: "Distintos fenómenos se describen con distintos tipos de función, y reconocer el patrón acelera el modelado.\n\nLineal: cambio a ritmo constante, como un costo con cuota fija más una tarifa por unidad.\nCuadrática: trayectorias de proyectiles, áreas, problemas de optimización.\nExponencial: crecimiento poblacional, decaimiento radiactivo, interés compuesto, descarga de un capacitor.\nTrigonométrica: todo lo periódico, como corriente alterna, vibraciones u oleaje.\n\nEstos modelos son los que después se derivarán para obtener razones de cambio con significado físico.",
        ejemplos: ["Decaimiento: m(t) = m₀·e^(-kt)\nMovimiento con gravedad: h(t) = h₀ + v₀t - 4.9t²\nCorriente alterna: i(t) = I·sen(ωt)"]
      },
    ]
  },
  {
    numero: "2",
    titulo: "Límites y continuidad",
    texto: "El límite es la herramienta que hace posible el cálculo. Describe hacia qué valor se aproxima una función cuando la variable se acerca a un punto, sin necesidad de que la función esté definida ahí. Sobre esa idea se construyen la derivada y, más adelante, la integral. Este tema desarrolla el concepto, las técnicas de cálculo y su consecuencia inmediata, la continuidad.",
    subtemas: [
      {
        numero: "2.1",
        titulo: "Introducción al concepto de límite de una función de variable real",
        texto: "DEFINICIÓN INTUITIVA. El límite de f(x) cuando x tiende a a es el valor al que se acerca f(x) conforme x se aproxima a a. Lo que ocurra exactamente en a no importa: la función puede no estar definida ahí y aun así tener límite.\n\nINDETERMINACIONES. Al sustituir directamente pueden aparecer expresiones sin valor definido: 0/0, ∞/∞, ∞-∞, 0·∞, 1^∞. No significan que el límite no exista, sino que hay que transformar la expresión para calcularlo.\n\nMÉTODOS TABULAR Y GRÁFICO. El tabular evalúa la función en valores cada vez más próximos a a por ambos lados; el gráfico observa la tendencia de la curva. Ambos sugieren el resultado, no lo demuestran.\n\nPROPIEDADES. El límite de una suma es la suma de los límites, y lo mismo vale para producto y cociente, este último siempre que el denominador no tienda a cero.",
        ejemplos: ["f(x) = (x² - 1)/(x - 1) no existe en x = 1, pero:\nx = 0.9  → 1.9\nx = 0.99 → 1.99\nx = 1.01 → 2.01\nEl límite es 2."]
      },
      {
        numero: "2.2",
        titulo: "Cálculo de límites por métodos algebraicos",
        texto: "LÍMITES LATERALES. Se analiza la aproximación por la izquierda y por la derecha. El límite existe solo si ambos coinciden; es la herramienta para funciones definidas por partes.\n\nFUNCIONES RACIONALES. Ante una indeterminación 0/0 se factoriza y se cancela el factor común, o se racionaliza cuando hay raíces.\n\nTRASCENDENTES. Conviene memorizar dos límites notables: sen(x)/x tiende a 1 y (1 - cos x)/x tiende a 0, ambos cuando x tiende a 0. Para exponenciales y logarítmicas se usan sus propiedades algebraicas.\n\nINFINITOS Y AL INFINITO. En un cociente de polinomios cuando x tiende a infinito, se comparan los grados: si el del numerador es menor, el límite es 0; si son iguales, es el cociente de los coeficientes principales; si es mayor, el límite es infinito.",
        ejemplos: ["lím (x²-9)/(x-3) cuando x→3\n= lím (x-3)(x+3)/(x-3) = lím (x+3) = 6", "lím (3x² + 2)/(5x² - x) cuando x→∞ = 3/5"]
      },
      {
        numero: "2.3",
        titulo: "Continuidad en un punto y en un intervalo",
        texto: "Una función es continua en a si se cumplen tres condiciones a la vez: f(a) está definida, el límite cuando x tiende a a existe, y ambos valores coinciden. Si falla cualquiera, hay discontinuidad.\n\nEs continua en un intervalo si lo es en cada uno de sus puntos. En un intervalo cerrado, en los extremos se exige continuidad lateral.\n\nIntuitivamente, una función continua se dibuja sin levantar el lápiz. La continuidad es requisito de varios teoremas posteriores, entre ellos el del valor medio y el de Rolle.",
        ejemplos: ["f(x) = (x²-4)/(x-2) es discontinua en x = 2: no está definida ahí.\nSe vuelve continua redefiniéndola con f(2) = 4."]
      },
      {
        numero: "2.4",
        titulo: "Tipos de discontinuidades",
        texto: "REMOVIBLE O EVITABLE. El límite existe pero no coincide con el valor de la función, o la función no está definida ahí. Se corrige redefiniendo ese único punto; en la gráfica aparece como un hueco.\n\nDE SALTO. Los límites laterales existen pero son distintos. No se puede corregir; es típica de las funciones definidas por partes y de las funciones escalón.\n\nINFINITA O ESENCIAL. Al menos un límite lateral tiende a infinito. Corresponde a una asíntota vertical y es frecuente en funciones racionales donde se anula el denominador.",
        ejemplos: ["Removible: (x²-1)/(x-1) en x = 1\nDe salto: f(x) = {1 si x<0; 2 si x≥0} en x = 0\nInfinita: 1/x en x = 0"]
      },
    ]
  },
  {
    numero: "3",
    titulo: "La derivada",
    texto: "La derivada mide la razón de cambio instantánea de una función: qué tan rápido varía su valor en un punto. Geométricamente es la pendiente de la recta tangente; físicamente, la velocidad instantánea. Este tema construye el concepto desde el límite y desarrolla las reglas que permiten derivar sin recurrir a él cada vez.",
    subtemas: [
      {
        numero: "3.1",
        titulo: "Interpretación de la derivada",
        texto: "EL PROBLEMA DE LA RECTA TANGENTE. La pendiente de una recta secante entre dos puntos de la curva se calcula con la fórmula habitual. Al acercar el segundo punto al primero, la secante se aproxima a la tangente, y su pendiente al límite del cociente. Ese límite es la derivada.\n\nLA VELOCIDAD INSTANTÁNEA. Si una función describe la posición en el tiempo, el cociente de incrementos da la velocidad promedio en un intervalo. Al reducir el intervalo a cero se obtiene la velocidad en un instante preciso.\n\nAmbas interpretaciones son el mismo límite, y conviene tenerlas presentes: una explica la geometría, la otra el significado físico.",
        ejemplos: ["Si s(t) = t² describe la posición,\nvelocidad promedio entre t=2 y t=3: (9-4)/(3-2) = 5\nvelocidad instantánea en t=2: s'(2) = 4"]
      },
      {
        numero: "3.2",
        titulo: "Incrementos y razón de cambio",
        texto: "Un incremento es la variación de una cantidad: Δx es el cambio en la entrada y Δy el cambio correspondiente en la salida.\n\nEl cociente Δy/Δx es la razón de cambio promedio en ese intervalo y representa la pendiente de la secante. Cuando Δx se hace tender a cero, ese cociente se convierte en la razón de cambio instantánea, es decir, la derivada.\n\nEsta notación es el puente entre la idea intuitiva de cambio y la definición formal del subtema siguiente.",
        ejemplos: ["f(x) = x², de x = 1 a x = 1.5\nΔx = 0.5\nΔy = 2.25 - 1 = 1.25\nΔy/Δx = 2.5"]
      },
      {
        numero: "3.3",
        titulo: "Definición de derivada como límite y regla de los cuatro pasos",
        texto: "La derivada se define como el límite, cuando h tiende a cero, del cociente [f(x+h) - f(x)]/h.\n\nLa regla de los cuatro pasos sistematiza su cálculo:\n1. Calcular f(x + h).\n2. Restar f(x).\n3. Dividir todo entre h y simplificar hasta eliminar la indeterminación.\n4. Tomar el límite cuando h tiende a 0.\n\nEste procedimiento es laborioso y por eso se abandona pronto en favor de las reglas del subtema 3.4. Aun así conviene dominarlo, porque es la definición de la que se deducen todas esas reglas.",
        ejemplos: ["f(x) = x²\n1) f(x+h) = x² + 2xh + h²\n2) f(x+h) - f(x) = 2xh + h²\n3) (2xh + h²)/h = 2x + h\n4) lím(h→0) 2x + h = 2x\n\nf'(x) = 2x"]
      },
      {
        numero: "3.4",
        titulo: "Cálculo de derivadas",
        texto: "POTENCIAS Y SUMAS. La derivada de xⁿ es n·x^(n-1). La derivada de una suma es la suma de las derivadas, y una constante multiplicando sale fuera. La derivada de una constante es cero.\n\nPRODUCTOS Y COCIENTES. Para el producto: la derivada del primero por el segundo, más el primero por la derivada del segundo. Para el cociente: derivada del numerador por el denominador, menos numerador por derivada del denominador, todo sobre el denominador al cuadrado.\n\nREGLA DE LA CADENA. Para una función compuesta, la derivada de la externa evaluada en la interna, multiplicada por la derivada de la interna. Es la regla que más se usa y la que más errores provoca al olvidar el último factor.\n\nTRIGONOMÉTRICAS. La derivada de sen x es cos x; la de cos x es -sen x; la de tan x es sec²x. Entre las inversas, la de arcsen x es 1/√(1-x²).\n\nLOGARÍTMICAS Y EXPONENCIALES. La derivada de ln x es 1/x; la de eˣ es eˣ; la de aˣ es aˣ·ln a.\n\nHIPERBÓLICAS. La derivada de senh x es cosh x, y la de cosh x es senh x, sin cambio de signo.",
        ejemplos: ["Producto: (x²·sen x)' = 2x·sen x + x²·cos x", "Cadena: (sen(3x²))' = cos(3x²)·6x", "Cociente: ((x+1)/(x-1))' = -2/(x-1)²"]
      },
      {
        numero: "3.5",
        titulo: "Derivada de funciones implícitas",
        texto: "Cuando y no está despejada, se deriva toda la ecuación respecto a x recordando que y es función de x. Por eso, al derivar cualquier término que contenga y, aparece el factor dy/dx como consecuencia de la regla de la cadena.\n\nEl procedimiento es: derivar ambos lados, agrupar los términos con dy/dx de un lado, factorizar y despejar.\n\nEl resultado suele depender de x y de y a la vez, lo cual es normal y no indica error.",
        ejemplos: ["x² + y² = 25\n2x + 2y·(dy/dx) = 0\ndy/dx = -x/y\n\nEn el punto (3, 4): dy/dx = -3/4"]
      },
      {
        numero: "3.6",
        titulo: "Derivadas de orden superior",
        texto: "Derivar la derivada produce la segunda derivada, y el proceso puede repetirse. Se escriben f'', f''' y, a partir de la cuarta, con superíndice entre paréntesis.\n\nSu significado es importante. Si la función describe posición, la primera derivada es velocidad y la segunda, aceleración. En el análisis de gráficas, la segunda derivada determina la concavidad y permite clasificar los puntos críticos, como se verá en el tema 4.",
        ejemplos: ["f(x) = x⁴ - 3x²\nf'(x)  = 4x³ - 6x\nf''(x) = 12x² - 6\nf'''(x) = 24x"]
      },
    ]
  },
  {
    numero: "4",
    titulo: "Aplicaciones de la derivada",
    texto: "Este tema pone la derivada a trabajar. Con ella se analiza el comportamiento de una función, se grafican curvas sin tabular, se resuelven problemas de optimización y se calculan aproximaciones. Es la unidad donde el cálculo deja de ser técnica y se vuelve herramienta de ingeniería.",
    subtemas: [
      {
        numero: "4.1",
        titulo: "Teorema de Rolle y teorema del valor medio",
        texto: "TEOREMA DE ROLLE. Si una función es continua en un intervalo cerrado, derivable en su interior y toma el mismo valor en ambos extremos, entonces existe al menos un punto interior donde la derivada se anula. Geométricamente: hay un punto con tangente horizontal.\n\nTEOREMA DEL VALOR MEDIO. Generaliza el anterior sin exigir que los extremos coincidan: existe un punto interior donde la derivada iguala a la pendiente de la secante entre los extremos. Es decir, en algún momento la razón de cambio instantánea coincide con la promedio.\n\nAmbos sostienen buena parte de los resultados posteriores del curso.",
        ejemplos: ["f(x) = x² - 4x + 3 en [1, 3]\nf(1) = f(3) = 0, se cumple Rolle.\nf'(x) = 2x - 4 = 0  →  c = 2"]
      },
      {
        numero: "4.2",
        titulo: "Función creciente y decreciente",
        texto: "Una función es creciente donde su derivada es positiva y decreciente donde es negativa. Es el criterio más directo que ofrece la derivada.\n\nEl procedimiento consiste en calcular la derivada, encontrar los valores donde se anula o no existe, dividir el dominio en intervalos con esos valores y evaluar el signo de la derivada en cada uno.\n\nLos puntos donde la derivada cambia de signo son candidatos a máximo o mínimo, lo que conecta directamente con los subtemas siguientes.",
        ejemplos: ["f(x) = x³ - 3x\nf'(x) = 3x² - 3 = 0  →  x = ±1\nx < -1: f' > 0, creciente\n-1 < x < 1: f' < 0, decreciente\nx > 1: f' > 0, creciente"]
      },
      {
        numero: "4.3",
        titulo: "Valores extremos máximos y mínimos de una función",
        texto: "Un extremo absoluto es el mayor o menor valor que alcanza la función en todo el intervalo considerado. Un extremo relativo o local lo es solo en una vecindad del punto.\n\nLos puntos críticos son aquellos donde la derivada vale cero o no existe. Todo extremo relativo ocurre en un punto crítico, pero no todo punto crítico es extremo: puede ser un punto de inflexión con tangente horizontal.\n\nPara extremos absolutos en un intervalo cerrado se evalúa la función en los puntos críticos y también en los extremos del intervalo, y se compara.",
        ejemplos: ["f(x) = x³ tiene un punto crítico en x = 0,\npero no es máximo ni mínimo: la función sigue creciendo."]
      },
      {
        numero: "4.4",
        titulo: "Criterio de la primera derivada para máximos y mínimos",
        texto: "Se examina el cambio de signo de la derivada alrededor de cada punto crítico.\n\nSi pasa de positiva a negativa, la función cambia de creciente a decreciente y hay un máximo relativo.\nSi pasa de negativa a positiva, hay un mínimo relativo.\nSi no cambia de signo, el punto no es extremo.\n\nSu ventaja sobre el criterio de la segunda derivada es que siempre concluye, incluso cuando la segunda derivada se anula o no existe.",
        ejemplos: ["f(x) = x³ - 3x,  puntos críticos x = ±1\nEn x = -1: f' pasa de + a -, máximo relativo\nEn x = 1: f' pasa de - a +, mínimo relativo"]
      },
      {
        numero: "4.5",
        titulo: "Concavidad y puntos de inflexión de funciones",
        texto: "La concavidad describe la curvatura. Donde la segunda derivada es positiva, la curva es cóncava hacia arriba y se abre como un recipiente; donde es negativa, es cóncava hacia abajo.\n\nUn punto de inflexión es donde cambia la concavidad. Para encontrarlos se iguala la segunda derivada a cero y se verifica que efectivamente haya cambio de signo alrededor: que se anule no basta.",
        ejemplos: ["f(x) = x³\nf''(x) = 6x\nx < 0: cóncava hacia abajo\nx > 0: cóncava hacia arriba\nPunto de inflexión en x = 0"]
      },
      {
        numero: "4.6",
        titulo: "Criterio de la segunda derivada para máximos y mínimos",
        texto: "Se evalúa la segunda derivada en cada punto crítico. Si resulta negativa, la curva es cóncava hacia abajo ahí y el punto es un máximo relativo. Si resulta positiva, es un mínimo relativo.\n\nSi la segunda derivada se anula, el criterio no decide nada y hay que recurrir al de la primera derivada.\n\nEs más rápido que el criterio anterior cuando la segunda derivada es fácil de calcular, pero no siempre concluye.",
        ejemplos: ["f(x) = x³ - 3x,  f''(x) = 6x\nf''(-1) = -6 < 0  →  máximo\nf''(1) = 6 > 0  →  mínimo"]
      },
      {
        numero: "4.7",
        titulo: "Análisis de la variación de una función y graficación",
        texto: "Reúne todo lo anterior en un procedimiento para trazar una curva sin tabular. El orden habitual es:\n\n1. Determinar el dominio.\n2. Encontrar las intersecciones con los ejes.\n3. Verificar simetría, par o impar.\n4. Localizar asíntotas verticales y horizontales.\n5. Con la primera derivada, hallar intervalos de crecimiento y extremos.\n6. Con la segunda, determinar concavidad y puntos de inflexión.\n7. Trazar la gráfica con esa información.\n\nEs la actividad que mejor integra el curso completo.",
        ejemplos: ["Para f(x) = x/(x²+1):\nDominio ℝ, impar, asíntota horizontal y = 0,\nmáximo en x = 1, mínimo en x = -1."]
      },
      {
        numero: "4.8",
        titulo: "Razones de cambio relacionadas",
        texto: "Son problemas donde dos o más cantidades varían con el tiempo y están ligadas por una ecuación. Se conoce una razón de cambio y se busca otra.\n\nEl procedimiento es: escribir la ecuación que relaciona las variables, derivar ambos lados respecto al tiempo aplicando la regla de la cadena, y sustituir los valores conocidos al final, nunca antes de derivar.\n\nEse último punto es el error más frecuente: sustituir antes de derivar convierte una variable en constante y el resultado sale mal.",
        ejemplos: ["Un globo esférico se infla a 100 cm³/s. ¿Qué tan rápido crece el radio cuando r = 5?\nV = (4/3)πr³\ndV/dt = 4πr²·(dr/dt)\n100 = 4π(25)·(dr/dt)\ndr/dt = 1/π cm/s"]
      },
      {
        numero: "4.9",
        titulo: "Problemas de optimización",
        texto: "Consisten en encontrar el valor que hace máxima o mínima una cantidad sujeta a restricciones. Aparecen constantemente en ingeniería: minimizar material, maximizar resistencia, reducir costo.\n\nEl procedimiento tiene cinco pasos: identificar qué se optimiza, escribir esa cantidad como función, usar la restricción para dejarla en una sola variable, derivar e igualar a cero, y verificar que el punto hallado sea efectivamente el extremo buscado.\n\nConviene no olvidar el último paso ni el dominio con sentido físico del problema.",
        ejemplos: ["Caja sin tapa de volumen 32 cm³ con base cuadrada y mínimo material:\nV = x²h = 32  →  h = 32/x²\nA = x² + 4xh = x² + 128/x\nA' = 2x - 128/x² = 0  →  x = 4 cm"]
      },
      {
        numero: "4.10",
        titulo: "Definición de diferencial",
        texto: "El diferencial dy se define como f'(x)·dx y representa el cambio que tendría la función si siguiera exactamente su recta tangente.\n\nConviene distinguirlo de Δy, que es el cambio real de la función. Para incrementos pequeños ambos son muy próximos, y esa proximidad es lo que justifica su uso como aproximación.\n\nEl diferencial es además la notación que abre paso al cálculo integral.",
        ejemplos: ["f(x) = x²,  x = 3,  dx = 0.1\ndy = 2(3)(0.1) = 0.6\nΔy = 3.1² - 3² = 0.61\nLa diferencia es 0.01"]
      },
      {
        numero: "4.11",
        titulo: "Cálculo de aproximaciones usando diferenciales",
        texto: "Permite estimar valores de funciones difíciles de evaluar a mano, partiendo de un punto cercano cuyo valor sí se conoce. La fórmula es f(x + dx) ≈ f(x) + f'(x)·dx.\n\nTambién sirve para estimar la propagación de errores: si una medición tiene cierta incertidumbre, el diferencial indica cuánto afecta al resultado calculado. Esa aplicación es especialmente útil en ingeniería.",
        ejemplos: ["Aproximar √26 partiendo de √25:\nf(x) = √x,  f'(x) = 1/(2√x)\n√26 ≈ 5 + (1/10)(1) = 5.1\nValor real: 5.0990"]
      },
      {
        numero: "4.12",
        titulo: "La regla de L'Hôpital",
        texto: "Cuando un límite produce la indeterminación 0/0 o ∞/∞, la regla permite derivar numerador y denominador por separado y volver a tomar el límite. Puede aplicarse repetidamente mientras la indeterminación persista.\n\nDos advertencias importantes. Primero, hay que verificar que realmente exista la indeterminación antes de aplicarla; usarla sin eso da resultados falsos. Segundo, no se deriva el cociente con la regla del cociente: se derivan numerador y denominador de forma independiente.\n\nLas demás indeterminaciones deben transformarse a 0/0 o ∞/∞ antes de aplicarla.",
        ejemplos: ["lím (sen x)/x cuando x→0  es 0/0\n= lím (cos x)/1 = 1", "lím (eˣ)/(x²) cuando x→∞ es ∞/∞\n= lím eˣ/(2x) = lím eˣ/2 = ∞"]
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
  print("Esperado: 4 temas y 37 subtemas, ninguno sin texto.");
  print("");
  print("Ultimo paso: en la carpeta frontend ejecuta");
  print("   php artisan optimize:clear");
}
