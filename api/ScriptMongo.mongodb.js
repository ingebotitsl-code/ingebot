// =========================================================================
// TutorIA ITSL
// MongoDB
// Contenido académico y conversaciones
// =========================================================================

use("ChatBot");


// =========================================================================
// ASIGNATURAS
// =========================================================================

db.createCollection("asignaturas", {

    validator: {

        $jsonSchema: {

            bsonType: "object",

            required: [
                "nombre",
                "temas",
                "created_at",
                "updated_at"
            ],

            properties: {

                nombre: {
                    bsonType: "string",
                    description: "Nombre de la asignatura"
                },

                temas: {

                    bsonType: "array",

                    items: {

                        bsonType: "object",

                        required: [
                            "numero",
                            "titulo",
                            "texto",
                            "subtemas"
                        ],

                        properties: {

                            numero: {
                                bsonType: "string",
                                description: "Número del tema, ejemplo: 1, 2, 3"
                            },

                            titulo: {
                                bsonType: "string",
                                description: "Título del tema"
                            },

                            texto: {
                                bsonType: "string",
                                description: "Texto o resumen del tema"
                            },

                            subtemas: {

                                bsonType: "array",

                                items: {

                                    bsonType: "object",

                                    required: [
                                        "numero",
                                        "titulo",
                                        "texto",
                                        "ejemplos"
                                    ],

                                    properties: {

                                        numero: {
                                            bsonType: "string",
                                            description: "Número del subtema, ejemplo: 1.1, 1.2"
                                        },

                                        titulo: {
                                            bsonType: "string",
                                            description: "Título del subtema"
                                        },

                                        texto: {
                                            bsonType: "string",
                                            description: "Texto o resumen del subtema"
                                        },

                                        ejemplos: {

                                            bsonType: "array",

                                            items: {
                                                bsonType: "string"
                                            },

                                            description:
                                                "Ejemplos relacionados con el subtema"
                                        }

                                    }
                                }
                            }

                        }
                    }
                },

                created_at: {
                    bsonType: "date"
                },

                updated_at: {
                    bsonType: "date"
                }

            }
        }
    },

    validationLevel: "moderate"
});

// =========================================================================
// Historial de chats
// =========================================================================
db.createCollection("chat_history", {
    validator: {
        $jsonSchema: {
            bsonType: "object",

            required: [
                "session_id",
                "user_id",
                "mode",
                "messages",
                "created_at",
                "updated_at"
            ],

            properties: {

                session_id: {
                    bsonType: "string",
                    description: "Identificador único de la conversación"
                },

                user_id: {
                    bsonType: "int",
                    description: "ID del usuario almacenado en MySQL"
                },

                mode: {
                    bsonType: "string",
                    enum: ["levia", "bardock"],
                    description: "Modo del chatbot utilizado en la conversación"
                },

                title: {
                    bsonType: ["string", "null"],
                    description: "Título mostrado en el historial de chats"
                },

                summary: {
                    bsonType: ["string", "null"],
                    description: "Resumen de la conversación para facilitar la memoria"
                },

                messages: {
                    bsonType: "array",

                    items: {
                        bsonType: "object",

                        required: [
                            "message_id",
                            "sender",
                            "content",
                            "created_at"
                        ],

                        properties: {

                            message_id: {
                                bsonType: "objectId"
                            },

                            sender: {
                                bsonType: "string",
                                enum: ["user", "assistant"]
                            },

                            content: {
                                bsonType: "string"
                            },

                            topic_number: {
                                bsonType: ["string", "null"],
                                description: "Número del tema consultado en Bardock"
                            },

                            subtopic_number: {
                                bsonType: ["string", "null"],
                                description: "Número del subtema consultado en Bardock"
                            },

                            created_at: {
                                bsonType: "date"
                            }
                        }
                    }
                },

                created_at: {
                    bsonType: "date"
                },

                updated_at: {
                    bsonType: "date"
                },

                last_message_at: {
                    bsonType: ["date", "null"]
                }
            }
        }
    },

    validationLevel: "moderate"
});