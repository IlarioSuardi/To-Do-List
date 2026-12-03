
import { Hono } from "hono";

const app = new Hono();

// READ
app.get("/api/todos", async (c) => {
    const { results } = await c.env.DB
        .prepare("SELECT * FROM todos ORDER BY id DESC")
        .all();

    return c.json(results);
});

// CREATE
app.post("/api/todos", async (c) => {
    const body = await c.req.json();

    if (!body.title || !body.title.trim()) {
        return c.json({ error: "Titolo obbligatorio" }, 400);
    }

    await c.env.DB.prepare(
        "INSERT INTO todos (title, completed, created_at, modified_at) VALUES (?, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)"
    )
    .bind(body.title.trim())
    .run();

    return c.json({ message: "Task aggiunto" }, 201);
});

// UPDATE
app.put("/api/todos/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();

    await c.env.DB.prepare(
        "UPDATE todos SET title = ?, completed = ?, modified_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
    .bind(body.title, body.completed, id)
    .run();

    return c.json({ message: "Task aggiornato" });
});

// DELETE
app.delete("/api/todos/:id", async (c) => {
    const id = c.req.param("id");

    await c.env.DB
        .prepare("DELETE FROM todos WHERE id = ?")
        .bind(id)
        .run();

    return c.json({ message: "Task eliminato" });
});

export default app;
