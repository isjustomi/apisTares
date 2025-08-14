// server.js
import express from "express";
import cors from "cors";
import setupSwagger from "./swagger.js";

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// "Base de datos" en memoria (se reinicia en cada arranque)
let nextId = 2;
let tasks = [
  { id: 1, title: "Estudiar Express", description: "Completar la evaluación final", complete: true }
];

// Helpers
const allowedKeys = ["title", "description", "complete"];
const isBoolean = (v) => typeof v === "boolean";

const validateIdParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "El parámetro :id debe ser un entero positivo" });
  }
  req.id = id;
  next();
};

const validateTaskBody = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object") {
    return res.status(400).json({ message: "Se requiere un cuerpo JSON" });
  }

  const keys = Object.keys(body);
  const unknown = keys.filter((k) => !allowedKeys.includes(k));
  if (unknown.length) {
    return res.status(400).json({ message: `Campos no permitidos: ${unknown.join(", ")}` });
  }

  const { title, description, complete } = body;

  // Validaciones mínimas
  if (typeof title !== "string" || title.trim().length < 3) {
    return res.status(400).json({ message: "title debe ser string (mínimo 3 caracteres)" });
  }
  if (typeof description !== "string" || description.trim().length < 5) {
    return res.status(400).json({ message: "description debe ser string (mínimo 5 caracteres)" });
  }
  if (!isBoolean(complete)) {
    return res.status(400).json({ message: "complete debe ser boolean (true/false)" });
  }
  next();
};

// Salud
app.get("/", (req, res) => {
  res.json({ ok: true, service: "todo-api", docs: "/api-docs" });
});

/**
 * @swagger
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - complete
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           example: Estudiar Express
 *         description:
 *           type: string
 *           example: Completar la evaluación final
 *         complete:
 *           type: boolean
 *           example: true
 *   parameters:
 *     idParam:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *       description: ID de la tarea
 */

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Gestión de tareas
 */

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Devuelve todas las tareas
 *     tags: [Tasks]
 *     responses:
 *       200:
 *         description: Lista de tareas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 */
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Devuelve una tarea por su ID
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Tarea encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: No encontrada
 */
app.get("/tasks/:id", validateIdParam, (req, res) => {
  const task = tasks.find((t) => t.id === req.id);
  if (!task) return res.status(404).json({ message: "Tarea no encontrada" });
  res.json(task);
});

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Crea una nueva tarea
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               complete:
 *                 type: boolean
 *             required: [title, description, complete]
 *     responses:
 *       201:
 *         description: Creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Datos inválidos
 */
app.post("/tasks", validateTaskBody, (req, res) => {
  const { title, description, complete } = req.body;
  const newTask = { id: nextId++, title: title.trim(), description: description.trim(), complete };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Actualiza una tarea existente
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               complete:
 *                 type: boolean
 *             required: [title, description, complete]
 *     responses:
 *       200:
 *         description: Actualizada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: No encontrada
 */
app.put("/tasks/:id", validateIdParam, validateTaskBody, (req, res) => {
  const idx = tasks.findIndex((t) => t.id === req.id);
  if (idx === -1) return res.status(404).json({ message: "Tarea no encontrada" });

  const { title, description, complete } = req.body;
  tasks[idx] = { id: req.id, title: title.trim(), description: description.trim(), complete };
  res.json(tasks[idx]);
});

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Elimina una tarea
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Eliminada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: No encontrada
 */
app.delete("/tasks/:id", validateIdParam, (req, res) => {
  const idx = tasks.findIndex((t) => t.id === req.id);
  if (idx === -1) return res.status(404).json({ message: "Tarea no encontrada" });
  tasks.splice(idx, 1);
  res.json({ message: "Tarea eliminada" });
});

// 👉 Swagger ANTES del 404
setupSwagger(app);

// 404 al final
app.use((req, res) => {
  res.status(404).json({ message: "Ruta no encontrada" });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
