// =========================================================================
// IngeBot — ITS Lerdo
// Actualización del contenido de BARDOK por identificador de documento
// Asignatura: Programación Orientada a Objetos (AED-1286)
// Temario oficial del TecNM, mayo 2016
//
// IMPORTANTE: este script NO usa use("ChatBot"). En algunos entornos esa
// instrucción no se aplica y todo termina escribiéndose en la base "test",
// que no es la que lee el backend. Aquí la base se toma de forma explícita
// con getSiblingDB, que funciona igual en mongosh y en los playgrounds.
//
// PASOS
//   1. Confirma que BASE e ID_ASIGNATURA sean los correctos.
//   2. Ejecuta el archivo completo.
//   3. En la carpeta frontend ejecuta:  php artisan optimize:clear
// =========================================================================

// Base de datos que lee el backend, según MONGODB_DATABASE del archivo .env
const BASE = "ChatBot";

// _id del documento que la interfaz está leyendo
const ID_ASIGNATURA = ObjectId("6abc4a79b0bd41f2d034166e");

const baseDatos = db.getSiblingDB(BASE);
const ahora = new Date();

print("Base de datos en uso: " + baseDatos.getName());
print("");

const temas = [

  // ---------------------------------------------------------------- Tema 1
  {
    numero: "1",
    titulo: "Introducción al paradigma de la programación orientada a objetos",
    texto:
      "La programación orientada a objetos es un paradigma que organiza el software en torno a objetos: " +
      "unidades que reúnen datos y comportamiento en una sola entidad. A diferencia de la programación " +
      "estructurada, donde los datos y las funciones viven separados, aquí cada objeto resguarda su propio " +
      "estado y expone las operaciones que pueden realizarse sobre él. Este tema presenta los elementos del " +
      "modelo de objetos y la notación con la que se representan.",
    subtemas: [
      {
        numero: "1.1",
        titulo: "Elementos del modelo de objetos",
        texto:
          "El modelo de objetos se sostiene en siete elementos.\n\n" +
          "CLASE: plantilla que define qué atributos y qué métodos tendrán los objetos de un tipo. No ocupa " +
          "memoria por sí misma; es el molde.\n\n" +
          "OBJETO: instancia concreta de una clase, con valores propios en sus atributos. Si Coche es la clase, " +
          "tu coche rojo con placa específica es un objeto.\n\n" +
          "ABSTRACCIÓN: quedarse con las características esenciales de algo para el problema que se resuelve e " +
          "ignorar el resto. Para un sistema escolar, de un alumno importa su matrícula y sus calificaciones, no " +
          "su color favorito.\n\n" +
          "MODULARIDAD: dividir el sistema en partes independientes que se pueden desarrollar y probar por " +
          "separado.\n\n" +
          "ENCAPSULAMIENTO: ocultar el estado interno del objeto y permitir el acceso solo a través de métodos " +
          "controlados. Protege los datos de modificaciones inválidas.\n\n" +
          "HERENCIA: crear una clase nueva a partir de otra existente, reutilizando sus atributos y métodos.\n\n" +
          "POLIMORFISMO: que un mismo mensaje produzca comportamientos distintos según el objeto que lo recibe.",
        ejemplos: [
          "class Alumno {\n    private String matricula;   // atributo encapsulado\n    private double promedio;\n\n    public double getPromedio() { return promedio; }\n}",
          "Abstracción: de una persona, un sistema de biblioteca modela nombre y libros prestados; un sistema médico modela tipo de sangre y alergias. Misma realidad, distintos modelos."
        ]
      },
      {
        numero: "1.2",
        titulo: "Lenguaje de modelado unificado: diagrama de clases",
        texto:
          "UML es una notación gráfica estándar para representar el diseño de un sistema antes de programarlo. " +
          "El diagrama de clases es el más usado en POO y muestra las clases, sus atributos, sus métodos y las " +
          "relaciones entre ellas.\n\n" +
          "Cada clase se dibuja como un rectángulo de tres secciones: el nombre arriba, los atributos en medio y " +
          "los métodos abajo. La visibilidad se marca con símbolos: el signo menos indica privado, el signo más " +
          "indica público y el numeral indica protegido.\n\n" +
          "Las relaciones principales son la asociación (una clase usa a otra), la agregación y la composición " +
          "(una clase contiene a otra, con distinto grado de dependencia) y la herencia, que se dibuja con una " +
          "flecha de punta triangular hueca apuntando a la clase base.",
        ejemplos: [
          "+---------------------+\n|      Alumno         |\n+---------------------+\n| - matricula: String |\n| - promedio: double  |\n+---------------------+\n| + getPromedio()     |\n| + inscribir()       |\n+---------------------+",
          "Herencia en UML: Persona <|--- Alumno significa que Alumno hereda de Persona."
        ]
      }
    ]
  },

  // ---------------------------------------------------------------- Tema 2
  {
    numero: "2",
    titulo: "Clases y objetos",
    texto:
      "Este tema cubre la construcción concreta de clases y objetos: cómo se declaran, cómo se crean en memoria, " +
      "cómo se comunican mediante métodos y cómo se controla su ciclo de vida con constructores y destructores. " +
      "Es el núcleo práctico de la asignatura.",
    subtemas: [
      {
        numero: "2.1",
        titulo: "Declaración de clases: atributos, métodos, encapsulamiento",
        texto:
          "Una clase se declara con la palabra reservada class seguida de su nombre. Dentro se definen los " +
          "atributos, que guardan el estado, y los métodos, que definen el comportamiento.\n\n" +
          "El encapsulamiento se aplica con modificadores de acceso:\n" +
          "• private: solo accesible dentro de la misma clase. Es la opción recomendada para los atributos.\n" +
          "• protected: accesible en la clase y en sus clases derivadas.\n" +
          "• public: accesible desde cualquier parte. Se reserva para los métodos que forman la interfaz del objeto.\n\n" +
          "La regla práctica es: atributos privados, métodos públicos solo cuando son parte de lo que el objeto " +
          "ofrece al exterior. Para leer o modificar un atributo privado se usan métodos de acceso, llamados " +
          "getters y setters, que permiten validar antes de asignar.",
        ejemplos: [
          "public class CuentaBancaria {\n    private double saldo;          // nadie toca el saldo directamente\n\n    public double getSaldo() {\n        return saldo;\n    }\n\n    public void depositar(double monto) {\n        if (monto > 0) {            // la validación es posible gracias al encapsulamiento\n            saldo += monto;\n        }\n    }\n}"
        ]
      },
      {
        numero: "2.2",
        titulo: "Instanciación de una clase",
        texto:
          "Instanciar es crear un objeto a partir de una clase y reservarle memoria. En Java y en C# se hace con " +
          "el operador new, que ejecuta el constructor y devuelve una referencia al objeto recién creado.\n\n" +
          "Conviene distinguir dos cosas: la variable y el objeto. La variable guarda una referencia, es decir, la " +
          "dirección donde vive el objeto, no el objeto mismo. Por eso, si dos variables apuntan al mismo objeto y " +
          "se modifica a través de una, el cambio se ve en la otra.\n\n" +
          "Mientras no se instancie, una variable de tipo clase vale null, y usarla provoca un error de referencia " +
          "nula en tiempo de ejecución.",
        ejemplos: [
          "Alumno a1 = new Alumno();      // se crea el objeto y a1 lo referencia\nAlumno a2 = a1;                // a2 apunta AL MISMO objeto, no a una copia\n\nAlumno a3;                     // vale null: todavía no hay objeto\n// a3.getPromedio();           // provocaría NullPointerException"
        ]
      },
      {
        numero: "2.3",
        titulo: "Referencia al objeto actual",
        texto:
          "Dentro de un método, la palabra reservada this (self en Python) es una referencia al objeto sobre el " +
          "que se está ejecutando ese método. Sirve para tres cosas.\n\n" +
          "Primero, desambiguar cuando un parámetro tiene el mismo nombre que un atributo: this.nombre se refiere " +
          "al atributo, mientras que nombre se refiere al parámetro.\n\n" +
          "Segundo, invocar otro constructor de la misma clase, con this(...) como primera instrucción.\n\n" +
          "Tercero, pasar el objeto actual como argumento a otro método, cuando una colaboración necesita conocer " +
          "quién la invocó.",
        ejemplos: [
          "public class Alumno {\n    private String nombre;\n\n    public void setNombre(String nombre) {\n        this.nombre = nombre;   // atributo = parámetro\n    }\n}"
        ]
      },
      {
        numero: "2.4",
        titulo: "Métodos: declaración, mensajes, paso de parámetros, retorno de valores",
        texto:
          "Un método declara una visibilidad, un tipo de retorno, un nombre y una lista de parámetros. Si no " +
          "devuelve nada, el tipo de retorno es void.\n\n" +
          "Invocar un método se llama enviar un mensaje al objeto: objeto.metodo(argumentos).\n\n" +
          "Sobre el paso de parámetros hay que tener cuidado con una confusión frecuente. En Java todo se pasa por " +
          "valor, pero cuando el parámetro es un objeto, lo que se copia es la referencia. Por eso el método puede " +
          "modificar el contenido del objeto y el cambio se conserva al salir, aunque no puede hacer que la " +
          "variable original apunte a otro objeto.\n\n" +
          "El retorno se produce con return, que además termina la ejecución del método en ese punto.",
        ejemplos: [
          "public double calcularPromedio(double[] calificaciones) {\n    double suma = 0;\n    for (double c : calificaciones) {\n        suma += c;\n    }\n    return suma / calificaciones.length;\n}",
          "Paso de parámetros:\nvoid cambiar(Alumno a) { a.setNombre(\"Ana\"); }   // SÍ afecta al objeto original\nvoid reemplazar(Alumno a) { a = new Alumno(); }   // NO afecta a la variable original"
        ]
      },
      {
        numero: "2.5",
        titulo: "Constructores y destructores: declaración, uso y aplicaciones",
        texto:
          "El constructor es el método que se ejecuta automáticamente al crear un objeto. Lleva el mismo nombre " +
          "que la clase y no declara tipo de retorno. Su propósito es dejar el objeto en un estado válido desde el " +
          "primer instante.\n\n" +
          "Si no se escribe ninguno, el compilador genera un constructor por omisión sin parámetros. En cuanto se " +
          "declara uno propio, ese constructor automático desaparece.\n\n" +
          "El destructor realiza la limpieza al final de la vida del objeto. En C++ se declara con el nombre de la " +
          "clase precedido de una tilde y se usa para liberar memoria reservada manualmente. En Java y C# el " +
          "recolector de basura libera la memoria por su cuenta, así que el equivalente práctico es cerrar " +
          "recursos externos, como archivos o conexiones, mediante bloques try-with-resources o el patrón " +
          "Dispose.",
        ejemplos: [
          "public class Alumno {\n    private String matricula;\n    private String nombre;\n\n    public Alumno(String matricula, String nombre) {\n        this.matricula = matricula;\n        this.nombre = nombre;\n    }\n}",
          "C++:\n~Alumno() { delete[] calificaciones; }   // libera lo reservado con new"
        ]
      },
      {
        numero: "2.6",
        titulo: "Sobrecarga de métodos",
        texto:
          "Sobrecargar es declarar varios métodos con el mismo nombre dentro de una clase, diferenciados por su " +
          "lista de parámetros: distinta cantidad, distintos tipos o distinto orden. El compilador elige cuál " +
          "ejecutar según los argumentos de la llamada, lo que se conoce como enlace estático o polimorfismo en " +
          "tiempo de compilación.\n\n" +
          "Un punto que suele provocar errores: el tipo de retorno no cuenta para distinguir sobrecargas. Dos " +
          "métodos con el mismo nombre y los mismos parámetros que solo difieran en lo que devuelven no compilan.\n\n" +
          "Los constructores también se sobrecargan, y es lo habitual: ofrecer varias formas de crear el objeto " +
          "según los datos disponibles.",
        ejemplos: [
          "public class Calculadora {\n    public int sumar(int a, int b) { return a + b; }\n    public double sumar(double a, double b) { return a + b; }\n    public int sumar(int a, int b, int c) { return a + b + c; }\n}\n\n// NO compila: solo cambia el retorno\n// public double sumar(int a, int b) { ... }"
        ]
      },
      {
        numero: "2.7",
        titulo: "Sobrecarga de operadores: concepto y utilidad, operadores unarios y binarios",
        texto:
          "Sobrecargar un operador es definir qué significan los símbolos del lenguaje, como el signo más o el de " +
          "multiplicación, cuando se aplican a objetos de una clase propia. Permite que un tipo definido por el " +
          "usuario se use con la misma naturalidad que un tipo primitivo.\n\n" +
          "Los operadores unarios actúan sobre un solo operando, como el incremento o el signo negativo. Los " +
          "binarios actúan sobre dos, como la suma o la comparación.\n\n" +
          "Una advertencia importante sobre los lenguajes: C++ y C# permiten sobrecargar operadores, pero Java no. " +
          "En Java el equivalente es escribir métodos con nombre explícito, como sumar o equals. Si tu curso " +
          "trabaja con Java, este subtema se estudia de forma conceptual o con ejemplos en C++.",
        ejemplos: [
          "C++, operador binario:\nMatriz Matriz::operator+(const Matriz& otra) {\n    Matriz r(filas, columnas);\n    for (int i = 0; i < filas; i++)\n        for (int j = 0; j < columnas; j++)\n            r.datos[i][j] = datos[i][j] + otra.datos[i][j];\n    return r;\n}",
          "Java, equivalente sin sobrecarga:\npublic Matriz sumar(Matriz otra) { ... }"
        ]
      }
    ]
  },

  // ---------------------------------------------------------------- Tema 3
  {
    numero: "3",
    titulo: "Herencia",
    texto:
      "La herencia permite construir una clase a partir de otra, reutilizando sus atributos y métodos y " +
      "agregando o modificando lo que haga falta. Expresa una relación de especialización: la clase derivada " +
      "es un tipo particular de la clase base.",
    subtemas: [
      {
        numero: "3.1",
        titulo: "Definición: clase base, clase derivada",
        texto:
          "La clase base, también llamada superclase o clase padre, contiene los miembros comunes. La clase " +
          "derivada, o subclase, hereda esos miembros y añade los suyos.\n\n" +
          "El criterio para decidir si corresponde usar herencia es la prueba \"es un\": un Perro es un Animal, " +
          "así que la herencia es adecuada. En cambio, un Coche no es un Motor, aunque lo tenga; esa relación es " +
          "de composición y se modela con un atributo, no con herencia.\n\n" +
          "Usar herencia donde correspondía composición es uno de los errores de diseño más frecuentes y produce " +
          "jerarquías rígidas y difíciles de mantener.",
        ejemplos: [
          "public class Persona {\n    protected String nombre;\n}\n\npublic class Alumno extends Persona {   // Alumno ES UNA Persona\n    private String matricula;\n}"
        ]
      },
      {
        numero: "3.2",
        titulo: "Clasificación: herencia simple, herencia múltiple",
        texto:
          "En la herencia simple una clase derivada tiene una sola clase base. Es el modelo de Java, C# y la " +
          "mayoría de los lenguajes modernos.\n\n" +
          "En la herencia múltiple una clase hereda de dos o más clases base. C++ y Python la permiten. Su riesgo " +
          "es el llamado problema del diamante: si dos clases base heredan de una misma raíz y una clase hereda de " +
          "ambas, se vuelve ambiguo cuál versión de un miembro repetido debe usarse.\n\n" +
          "Java y C# resolvieron esa ambigüedad prohibiendo la herencia múltiple de clases, pero permitiendo que " +
          "una clase implemente varias interfaces, que es la forma segura de obtener un efecto parecido.",
        ejemplos: [
          "Java, varias interfaces:\npublic class Pato extends Ave implements Nadador, Volador { ... }",
          "C++, herencia múltiple:\nclass Anfibio : public Terrestre, public Acuatico { ... };"
        ]
      },
      {
        numero: "3.3",
        titulo: "Reutilización de miembros heredados",
        texto:
          "La clase derivada puede usar directamente los miembros públicos y protegidos de su clase base, como si " +
          "fueran propios. Los miembros privados se heredan, en el sentido de que existen en el objeto, pero no " +
          "son accesibles de forma directa desde la derivada: hay que llegar a ellos mediante los métodos públicos " +
          "o protegidos que la base ofrezca.\n\n" +
          "Esa es la razón por la que el modificador protected existe: permite que las clases derivadas accedan a " +
          "un miembro sin abrirlo al resto del programa.\n\n" +
          "La reutilización es el beneficio más visible de la herencia: el código común se escribe una vez en la " +
          "base y todas las derivadas lo aprovechan.",
        ejemplos: [
          "public class Persona {\n    protected String nombre;              // accesible en las derivadas\n    private String curp;                  // NO accesible directamente\n    public String getCurp() { return curp; }\n}\n\npublic class Alumno extends Persona {\n    public String describir() {\n        return nombre + \" con CURP \" + getCurp();\n    }\n}"
        ]
      },
      {
        numero: "3.4",
        titulo: "Referencia al objeto de la clase base",
        texto:
          "La palabra reservada super (base en C#) es la referencia a la parte heredada del objeto. Tiene dos " +
          "usos.\n\n" +
          "El primero es invocar el constructor de la clase base desde el constructor de la derivada, con " +
          "super(...). Debe ser la primera instrucción del constructor, porque la parte heredada tiene que quedar " +
          "inicializada antes que la propia.\n\n" +
          "El segundo es llamar a la versión original de un método que la clase derivada redefinió, con " +
          "super.metodo(). Esto permite extender el comportamiento heredado en lugar de reemplazarlo por completo: " +
          "se ejecuta lo que hacía la base y después se agrega lo nuevo.",
        ejemplos: [
          "public class Empleado extends Persona {\n    private double sueldo;\n\n    public Empleado(String nombre, double sueldo) {\n        super(nombre);          // primero se inicializa la parte heredada\n        this.sueldo = sueldo;\n    }\n\n    @Override\n    public String describir() {\n        return super.describir() + \", sueldo: \" + sueldo;\n    }\n}"
        ]
      },
      {
        numero: "3.5",
        titulo: "Constructores y destructores en clases derivadas",
        texto:
          "Los constructores no se heredan. Cada clase declara los suyos, aunque se apoyen en los de la base.\n\n" +
          "El orden de construcción va de lo general a lo particular: primero se ejecuta el constructor de la " +
          "clase base y después el de la derivada. Si el constructor de la derivada no llama explícitamente a " +
          "super(...), el compilador inserta una llamada al constructor sin parámetros de la base; si la base no " +
          "tiene ese constructor, se produce un error de compilación.\n\n" +
          "La destrucción ocurre en el orden inverso: primero se libera la parte de la derivada y después la de la " +
          "base. Esto es visible sobre todo en C++, donde los destructores son explícitos.",
        ejemplos: [
          "Orden de ejecución al crear un Empleado:\n1. Constructor de Object\n2. Constructor de Persona\n3. Constructor de Empleado\n\nAl destruir (C++), el orden se invierte."
        ]
      },
      {
        numero: "3.6",
        titulo: "Redefinición de métodos en clases derivadas",
        texto:
          "Redefinir, o sobrescribir, es volver a declarar en la clase derivada un método que ya existía en la " +
          "base, con la misma firma, para darle un comportamiento propio. En Java se marca con la anotación " +
          "@Override, que no es obligatoria pero evita errores: si la firma no coincide con ninguna de la base, el " +
          "compilador avisa.\n\n" +
          "Conviene no confundir dos conceptos que se parecen en el nombre. La sobrecarga ocurre en la misma " +
          "clase, cambia la lista de parámetros y se resuelve en tiempo de compilación. La redefinición ocurre " +
          "entre clase base y derivada, conserva la firma y se resuelve en tiempo de ejecución según el objeto " +
          "real. Esta última es la base del polimorfismo.",
        ejemplos: [
          "public class Animal {\n    public void hacerSonido() { System.out.println(\"...\"); }\n}\n\npublic class Perro extends Animal {\n    @Override\n    public void hacerSonido() { System.out.println(\"Guau\"); }\n}\n\nAnimal a = new Perro();\na.hacerSonido();   // imprime \"Guau\": decide el objeto, no la variable"
        ]
      }
    ]
  },

  // ---------------------------------------------------------------- Tema 4
  {
    numero: "4",
    titulo: "Polimorfismo",
    texto:
      "El polimorfismo permite que una misma invocación produzca comportamientos distintos según el objeto que " +
      "la recibe. Es lo que hace posible escribir código que trabaje con una abstracción sin conocer las clases " +
      "concretas que la implementan.",
    subtemas: [
      {
        numero: "4.1",
        titulo: "Definición",
        texto:
          "Polimorfismo significa, literalmente, muchas formas. En POO se distinguen dos variantes.\n\n" +
          "El polimorfismo estático, o en tiempo de compilación, es la sobrecarga: el compilador decide qué " +
          "método ejecutar según los tipos de los argumentos.\n\n" +
          "El polimorfismo dinámico, o en tiempo de ejecución, es el que se obtiene al redefinir métodos: una " +
          "variable declarada con el tipo de la clase base puede referenciar objetos de cualquier clase derivada, " +
          "y la llamada se resuelve según el objeto real que haya en memoria, no según el tipo declarado.\n\n" +
          "Su utilidad práctica es poder tratar de manera uniforme objetos distintos: recorrer una lista de " +
          "figuras y pedirle a cada una su área, sin preguntar de qué figura se trata.",
        ejemplos: [
          "FiguraGeometrica[] figuras = { new Circulo(3), new Cuadrado(4) };\n\nfor (FiguraGeometrica f : figuras) {\n    System.out.println(f.calcularArea());   // cada una responde a su manera\n}"
        ]
      },
      {
        numero: "4.2",
        titulo: "Clases abstractas",
        texto:
          "Una clase abstracta es aquella que no puede instanciarse: existe para ser heredada. Se usa cuando un " +
          "concepto tiene sentido como categoría pero no como objeto concreto. FiguraGeometrica es el ejemplo " +
          "clásico: toda figura tiene área, pero no existe una figura que sea solo figura.\n\n" +
          "Un método abstracto se declara sin cuerpo: solo la firma. Toda clase derivada concreta está obligada a " +
          "implementarlo, y si no lo hace debe declararse abstracta también.\n\n" +
          "A diferencia de las interfaces, una clase abstracta sí puede tener atributos y métodos ya " +
          "implementados, que las derivadas heredan tal cual. Por eso conviene cuando las subclases comparten " +
          "estado o comportamiento, no solo un contrato.",
        ejemplos: [
          "public abstract class FiguraGeometrica {\n    protected String color;                       // estado compartido\n\n    public abstract double calcularArea();        // cada figura lo resuelve\n\n    public void describir() {                     // comportamiento común\n        System.out.println(\"Área: \" + calcularArea());\n    }\n}\n\npublic class Circulo extends FiguraGeometrica {\n    private double radio;\n\n    @Override\n    public double calcularArea() { return Math.PI * radio * radio; }\n}"
        ]
      },
      {
        numero: "4.3",
        titulo: "Interfaces",
        texto:
          "Una interfaz es un contrato: declara qué operaciones debe ofrecer una clase, sin decir cómo. " +
          "Tradicionalmente no contiene implementación ni estado, aunque las versiones recientes de Java admiten " +
          "métodos con implementación por omisión.\n\n" +
          "Su ventaja frente a la clase abstracta es que una clase puede implementar varias interfaces, mientras " +
          "que solo puede heredar de una clase. Esa es la salida que ofrecen Java y C# ante la ausencia de " +
          "herencia múltiple.\n\n" +
          "Las interfaces también pueden heredar de otras interfaces, lo que permite especializar un contrato: " +
          "partiendo de Vehiculo se pueden derivar VehiculoTerrestre y VehiculoAereo con operaciones adicionales.\n\n" +
          "El criterio para elegir: si las clases comparten estado y código, conviene una clase abstracta; si solo " +
          "comparten un conjunto de operaciones, conviene una interfaz.",
        ejemplos: [
          "public interface Vehiculo {\n    void acelerar();\n    void frenar();\n}\n\npublic interface VehiculoAereo extends Vehiculo {\n    void despegar();\n}\n\npublic class Avion implements VehiculoAereo {\n    public void acelerar() { ... }\n    public void frenar()   { ... }\n    public void despegar() { ... }\n}"
        ]
      },
      {
        numero: "4.4",
        titulo: "Variables polimórficas (plantillas): definición, uso y aplicaciones",
        texto:
          "Una variable polimórfica es aquella declarada con el tipo de una clase base o una interfaz, que en " +
          "tiempo de ejecución puede referenciar objetos de cualquier clase compatible. Es el mecanismo que " +
          "sostiene el polimorfismo dinámico.\n\n" +
          "El temario agrupa aquí también las plantillas, conocidas como genéricos en Java y C# y como templates " +
          "en C++. Permiten escribir una clase o un método que funcione con cualquier tipo, determinado al " +
          "usarlos. Una lista genérica puede contener alumnos o figuras sin reescribir la clase, y el compilador " +
          "verifica los tipos, lo que evita conversiones inseguras.\n\n" +
          "Su aplicación más común son las colecciones: listas, pilas y colas que funcionan con cualquier tipo de " +
          "elemento.",
        ejemplos: [
          "Variable polimórfica:\nFiguraGeometrica f;\nf = new Circulo(2);     // válido\nf = new Cuadrado(5);    // también válido",
          "Genéricos:\nList<Alumno> grupo = new ArrayList<>();\ngrupo.add(new Alumno(\"21230001\"));\n// grupo.add(\"texto\");   // error en compilación, no en ejecución"
        ]
      },
      {
        numero: "4.5",
        titulo: "Reutilización de código",
        texto:
          "La reutilización es el beneficio que persiguen en conjunto la herencia, las clases abstractas, las " +
          "interfaces y los genéricos. Hay tres vías principales.\n\n" +
          "Por herencia: el código común vive en la clase base y las derivadas lo aprovechan sin repetirlo.\n\n" +
          "Por composición: una clase usa objetos de otras para delegarles trabajo. Suele ser preferible a la " +
          "herencia porque acopla menos y permite cambiar el componente en tiempo de ejecución.\n\n" +
          "Por polimorfismo: el código se escribe contra la abstracción, de modo que al agregar una clase nueva no " +
          "hay que modificar lo ya escrito. Si un método recibe FiguraGeometrica, seguirá funcionando cuando " +
          "aparezca Triangulo, sin tocar una línea.",
        ejemplos: [
          "public double areaTotal(List<FiguraGeometrica> figuras) {\n    double total = 0;\n    for (FiguraGeometrica f : figuras) {\n        total += f.calcularArea();\n    }\n    return total;\n}\n// Funciona con las figuras de hoy y con las que se agreguen mañana."
        ]
      }
    ]
  },

  // ---------------------------------------------------------------- Tema 5
  {
    numero: "5",
    titulo: "Excepciones",
    texto:
      "Las excepciones son el mecanismo del paradigma para atender situaciones anómalas que ocurren durante la " +
      "ejecución, separando el código que resuelve el problema del código que hace el trabajo normal.",
    subtemas: [
      {
        numero: "5.1",
        titulo: "Definición",
        texto:
          "Una excepción es un objeto que representa una condición anómala surgida durante la ejecución y que " +
          "interrumpe el flujo normal del programa. Al producirse, el entorno busca un bloque capaz de atenderla; " +
          "si no lo encuentra, el programa termina de forma abrupta.\n\n" +
          "Conviene distinguir excepción de error. Una excepción es una condición de la que el programa puede " +
          "recuperarse, como un archivo que no existe o una división entre cero. Un error, en el sentido estricto " +
          "del término en Java, indica una falla del entorno de la que normalmente no se puede recuperar, como " +
          "agotar la memoria disponible.\n\n" +
          "La ventaja del mecanismo es que el código que detecta el problema no está obligado a resolverlo: puede " +
          "señalarlo y dejar que lo atienda quien tenga contexto para hacerlo.",
        ejemplos: [
          "int[] numeros = new int[3];\nnumeros[5] = 10;   // lanza ArrayIndexOutOfBoundsException"
        ]
      },
      {
        numero: "5.2",
        titulo: "Tipos de excepciones",
        texto:
          "En Java las excepciones se organizan en una jerarquía cuya raíz es Throwable, de la que descienden " +
          "Error y Exception.\n\n" +
          "Las excepciones verificadas, que heredan de Exception sin pasar por RuntimeException, el compilador " +
          "obliga a atenderlas o a declararlas con throws. Corresponden a situaciones previsibles del entorno, " +
          "como IOException al trabajar con archivos.\n\n" +
          "Las excepciones no verificadas heredan de RuntimeException y el compilador no exige tratarlas. Suelen " +
          "revelar defectos de programación: NullPointerException, ArithmeticException al dividir entre cero, " +
          "ArrayIndexOutOfBoundsException al salirse de un arreglo o NumberFormatException al convertir un texto " +
          "que no es numérico.\n\n" +
          "La distinción importa al diseñar: las verificadas comunican condiciones que el llamador debe prever; " +
          "las no verificadas señalan que hay algo que corregir en el código.",
        ejemplos: [
          "Verificada:\ntry { FileReader f = new FileReader(\"datos.txt\"); }\ncatch (IOException e) { ... }\n\nNo verificada:\nint x = 10 / 0;   // ArithmeticException, el compilador no obliga a nada"
        ]
      },
      {
        numero: "5.3",
        titulo: "Propagación de excepciones",
        texto:
          "Cuando un método lanza una excepción y no la atiende, esta se propaga al método que lo invocó, y así " +
          "sucesivamente hacia atrás por la pila de llamadas hasta encontrar un bloque que la capture. Si llega al " +
          "método principal sin ser atendida, el programa termina y se imprime la traza de la pila.\n\n" +
          "Esa traza es la herramienta de diagnóstico más útil que existe: muestra el tipo de excepción, el " +
          "mensaje y la secuencia exacta de llamadas, con archivo y número de línea. Conviene leerla de arriba " +
          "hacia abajo, porque la primera línea indica dónde se originó el problema.\n\n" +
          "En Java, un método que puede propagar una excepción verificada debe declararlo con la cláusula throws, " +
          "lo que obliga a quien lo invoque a decidir si la atiende o la sigue propagando.",
        ejemplos: [
          "public void leer() throws IOException {   // declara que puede propagarla\n    FileReader f = new FileReader(\"datos.txt\");\n}\n\npublic void procesar() {\n    try {\n        leer();              // aquí sí se atiende\n    } catch (IOException e) {\n        System.out.println(\"No se pudo leer: \" + e.getMessage());\n    }\n}"
        ]
      },
      {
        numero: "5.4",
        titulo: "Gestión de excepciones: manejo y lanzamiento",
        texto:
          "El manejo se realiza con la estructura try-catch-finally.\n\n" +
          "En el bloque try va el código que puede fallar. Cada catch atiende un tipo de excepción; pueden " +
          "encadenarse varios, y deben ordenarse de la excepción más específica a la más general, porque un catch " +
          "de tipo Exception colocado primero capturaría todo y dejaría a los siguientes inalcanzables.\n\n" +
          "El bloque finally se ejecuta siempre, haya o no excepción, y es el lugar para liberar recursos. En Java " +
          "moderno conviene usar try-with-resources, que los cierra automáticamente.\n\n" +
          "El lanzamiento se realiza con throw seguido de un objeto de excepción. Se usa cuando el método detecta " +
          "una condición que no puede resolver por sí mismo.",
        ejemplos: [
          "try {\n    int resultado = dividir(10, 0);\n} catch (ArithmeticException e) {\n    System.out.println(\"División inválida: \" + e.getMessage());\n} catch (Exception e) {           // el más general, al final\n    System.out.println(\"Error inesperado\");\n} finally {\n    System.out.println(\"Esto se ejecuta siempre\");\n}",
          "public int dividir(int a, int b) {\n    if (b == 0) {\n        throw new ArithmeticException(\"El divisor no puede ser cero\");\n    }\n    return a / b;\n}"
        ]
      },
      {
        numero: "5.5",
        titulo: "Creación y manejo de excepciones definidas por el usuario",
        texto:
          "Cuando ninguna excepción del lenguaje describe bien la condición que se desea señalar, se crea una " +
          "propia heredando de Exception, si se quiere que sea verificada, o de RuntimeException, si no.\n\n" +
          "El valor de hacerlo es la claridad: una SaldoInsuficienteException comunica el problema del dominio " +
          "mucho mejor que una excepción genérica, y permite que quien la atienda distinga ese caso de cualquier " +
          "otro.\n\n" +
          "La práctica recomendada es incluir un constructor que reciba el mensaje y pasárselo a la clase base con " +
          "super(mensaje), y agregar los datos del dominio que ayuden a diagnosticar, como el monto solicitado y " +
          "el saldo disponible.",
        ejemplos: [
          "public class SaldoInsuficienteException extends Exception {\n    private double faltante;\n\n    public SaldoInsuficienteException(String mensaje, double faltante) {\n        super(mensaje);\n        this.faltante = faltante;\n    }\n\n    public double getFaltante() { return faltante; }\n}\n\n// Uso\nif (monto > saldo) {\n    throw new SaldoInsuficienteException(\"Fondos insuficientes\", monto - saldo);\n}"
        ]
      }
    ]
  },

  // ---------------------------------------------------------------- Tema 6
  {
    numero: "6",
    titulo: "Flujos y archivos",
    texto:
      "Este tema aborda la persistencia: cómo un programa conserva información más allá de su ejecución, " +
      "escribiéndola en archivos y recuperándola después.",
    subtemas: [
      {
        numero: "6.1",
        titulo: "Definición",
        texto:
          "Un flujo, o stream, es una abstracción que representa una secuencia ordenada de datos que viaja entre " +
          "el programa y una fuente o un destino. Esa fuente puede ser un archivo, el teclado, la pantalla o una " +
          "conexión de red, y el programa los trata de la misma manera, lo que simplifica el código.\n\n" +
          "Los flujos se clasifican por dirección: los de entrada traen datos hacia el programa y los de salida " +
          "los envían hacia afuera.\n\n" +
          "Un archivo es un conjunto de datos almacenado de forma permanente, identificado por un nombre y una " +
          "ruta. La diferencia esencial con las variables es la persistencia: lo que está en memoria desaparece " +
          "al terminar el programa; lo que está en un archivo permanece.",
        ejemplos: [
          "Entrada:  archivo ---> FileReader ---> programa\nSalida:   programa ---> FileWriter ---> archivo"
        ]
      },
      {
        numero: "6.2",
        titulo: "Clasificación: archivos de texto y binarios",
        texto:
          "Un archivo de texto guarda caracteres codificados, por ejemplo en UTF-8. Puede abrirse y leerse en " +
          "cualquier editor, lo que facilita revisarlo y corregirlo a mano. A cambio, ocupa más espacio y obliga a " +
          "convertir los datos: un número guardado como texto debe analizarse para volver a ser número.\n\n" +
          "Un archivo binario guarda los datos tal como están representados en memoria. Es más compacto y más " +
          "rápido de leer y escribir, porque no hay conversión, pero no es legible para una persona y depende del " +
          "formato con que se escribió.\n\n" +
          "El criterio práctico: texto cuando la información deba ser revisada o intercambiada con otros " +
          "programas, como archivos CSV o JSON; binario cuando importen el tamaño y la velocidad, como en " +
          "imágenes o grandes volúmenes de registros.",
        ejemplos: [
          "Texto (legible):      21230001,Ana López,9.2\nBinario (no legible): sucesión de bytes sin formato visible"
        ]
      },
      {
        numero: "6.3",
        titulo: "Operaciones básicas y tipos de acceso",
        texto:
          "Las operaciones básicas sobre un archivo son cuatro: abrir, que establece la conexión y fija el modo de " +
          "trabajo; leer o escribir, que transfieren los datos; y cerrar, que libera el recurso y garantiza que lo " +
          "pendiente quede efectivamente guardado.\n\n" +
          "Cerrar es el paso que más se olvida y el que más problemas causa: si el programa termina sin cerrar, " +
          "parte de lo escrito puede perderse y el archivo puede quedar bloqueado. Por eso conviene usar " +
          "try-with-resources, que cierra automáticamente.\n\n" +
          "En cuanto al acceso, el secuencial recorre el archivo desde el principio, registro por registro, y es " +
          "el que usan los archivos de texto. El acceso directo, o aleatorio, permite situarse en una posición " +
          "concreta sin recorrer lo anterior, lo que resulta mucho más eficiente cuando se busca un registro " +
          "específico en un archivo grande.",
        ejemplos: [
          "try (BufferedReader br = new BufferedReader(new FileReader(\"alumnos.txt\"))) {\n    String linea;\n    while ((linea = br.readLine()) != null) {\n        System.out.println(linea);\n    }\n}   // se cierra solo, incluso si ocurre una excepción"
        ]
      },
      {
        numero: "6.4",
        titulo: "Manejo de objetos persistentes",
        texto:
          "La serialización consiste en convertir un objeto completo, con el valor de sus atributos, en una " +
          "secuencia de bytes que puede guardarse o transmitirse. La deserialización es el proceso inverso: " +
          "reconstruir el objeto con el mismo estado que tenía.\n\n" +
          "En Java, una clase habilita este mecanismo implementando la interfaz Serializable, que no declara " +
          "métodos: solo marca la clase como apta. Los atributos marcados como transient quedan fuera del proceso, " +
          "lo que resulta útil para datos sensibles, como una contraseña, o para valores que se pueden recalcular.\n\n" +
          "Una advertencia importante: al deserializar no se ejecuta el constructor, así que no conviene depender " +
          "de él para dejar el objeto en estado válido. Además, si la clase cambia entre el momento de guardar y " +
          "el de leer, la recuperación puede fallar; por eso se declara un identificador de versión explícito.",
        ejemplos: [
          "public class Alumno implements Serializable {\n    private static final long serialVersionUID = 1L;\n    private String nombre;\n    private transient String contrasena;   // no se guarda\n}\n\n// Guardar\ntry (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(\"alumno.dat\"))) {\n    out.writeObject(alumno);\n}\n\n// Recuperar\ntry (ObjectInputStream in = new ObjectInputStream(new FileInputStream(\"alumno.dat\"))) {\n    Alumno a = (Alumno) in.readObject();\n}"
        ]
      }
    ]
  }
];
// -------------------------------------------------------------------------
// Antes de escribir: mostrar qué contiene ese documento
// -------------------------------------------------------------------------
const antes = baseDatos.asignaturas.findOne({ _id: ID_ASIGNATURA });

if (!antes) {
  print("ERROR: no existe ninguna asignatura con ese _id en la base " + baseDatos.getName() + ".");
  print("");
  print("Asignaturas que SI existen en esta base:");
  baseDatos.asignaturas.find({}, { nombre: 1, temas: 1 }).forEach(function (a) {
    print("   " + a._id + "   " + a.nombre + "   (" + (a.temas || []).length + " temas)");
  });
  print("");
  print("Copia el _id correcto de la lista de arriba y pegalo en ID_ASIGNATURA.");
} else {
  print("==========================================================");
  print("ANTES");
  print("==========================================================");
  print("  nombre: " + antes.nombre);
  print("  temas:  " + (antes.temas || []).length);
  (antes.temas || []).forEach(function (t) {
    print("    " + t.numero + ". " + t.titulo + "  [" + (t.subtemas || []).length + " subtemas]");
  });
  print("");

  let resultado = null;
  try {
    resultado = baseDatos.asignaturas.updateOne(
      { _id: ID_ASIGNATURA },
      { $set: { temas: temas, updated_at: ahora } }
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
    print("");

    if (resultado.modifiedCount === 0) {
      print("ATENCION: no se modifico nada. O el contenido ya era identico, o");
      print("la escritura no se aplico. Revisa el estado de abajo.");
      print("");
    }

    const despues = baseDatos.asignaturas.findOne({ _id: ID_ASIGNATURA });
    print("==========================================================");
    print("DESPUES");
    print("==========================================================");
    print("  nombre: " + despues.nombre);
    print("  temas:  " + despues.temas.length);

    let totalSub = 0;
    let sinTexto = 0;
    despues.temas.forEach(function (t) {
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
    print("Esperado: 6 temas y 29 subtemas, ninguno sin texto.");
    print("");
    print("Ultimo paso: en la carpeta frontend ejecuta");
    print("   php artisan optimize:clear");
  }
}

// -------------------------------------------------------------------------
// Aviso sobre la base "test"
// -------------------------------------------------------------------------
const sobras = db.getSiblingDB("test");
const cuantas = sobras.asignaturas ? sobras.asignaturas.countDocuments({}) : 0;

if (cuantas > 0) {
  print("");
  print("==========================================================");
  print("NOTA: la base \"test\" tiene " + cuantas + " asignatura(s)");
  print("==========================================================");
  print("Son los intentos anteriores que se escribieron en la base");
  print("equivocada. El backend no las lee. Cuando confirmes que la");
  print("interfaz ya muestra los 6 temas, puedes borrarlas con:");
  print("   db.getSiblingDB(\"test\").asignaturas.drop()");
}
