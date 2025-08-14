import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API de Tareas (To-Do)",
      version: "1.0.0",
      description: "Gestión de tareas con Node.js y Express - Documentación generada con Swagger"
    },
    servers: [
      { url: "/", description: "Servidor actual" }
    ]
  },
  apis: ["./server.js"]
};

const swaggerSpec = swaggerJsDoc(options);

export default function setupSwagger(app) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
