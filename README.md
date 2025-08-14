# Todo API (Express + Swagger)

API REST simple para gestionar tareas con documentación Swagger.

## Scripts
- `npm install`
- `npm run dev` (desarrollo local con recarga)
- `npm start` (producción / Render)

## Endpoints
- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks` (body: `{ title, description, complete }`)
- `PUT /tasks/:id` (body: `{ title, description, complete }`)
- `DELETE /tasks/:id`

## Docs
- `GET /api-docs` (Swagger UI)
