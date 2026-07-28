import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, todosTable } from "@workspace/db";
import {
  ListTodosQueryParams,
  CreateTodoBody,
  GetTodoParams,
  UpdateTodoParams,
  UpdateTodoBody,
  DeleteTodoParams,
  ToggleTodoCompleteParams,
  ListTodosResponse,
  CreateTodoResponse,
  GetTodoResponse,
  UpdateTodoResponse,
  ToggleTodoCompleteResponse,
  GetTodoStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/todos", async (req, res): Promise<void> => {
  const query = ListTodosQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.priority) {
    conditions.push(eq(todosTable.priority, query.data.priority));
  }
  if (query.data.completed !== undefined) {
    conditions.push(eq(todosTable.completed, query.data.completed === "true"));
  }

  const todos = await db
    .select()
    .from(todosTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(todosTable.createdAt);

  res.json(ListTodosResponse.parse(todos));
});

router.post("/todos", async (req, res): Promise<void> => {
  const parsed = CreateTodoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [todo] = await db
    .insert(todosTable)
    .values({
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      priority: parsed.data.priority as "low" | "medium" | "high" | "urgent",
      dueDate: parsed.data.dueDate ?? null,
    })
    .returning();

  res.status(201).json(CreateTodoResponse.parse(todo));
});

router.get("/todos/stats", async (req, res): Promise<void> => {
  const allTodos = await db.select().from(todosTable);

  const stats = {
    total: allTodos.length,
    completed: allTodos.filter((t) => t.completed).length,
    pending: allTodos.filter((t) => !t.completed).length,
    byPriority: {
      low: allTodos.filter((t) => t.priority === "low").length,
      medium: allTodos.filter((t) => t.priority === "medium").length,
      high: allTodos.filter((t) => t.priority === "high").length,
      urgent: allTodos.filter((t) => t.priority === "urgent").length,
    },
  };

  res.json(GetTodoStatsResponse.parse(stats));
});

router.get("/todos/:id", async (req, res): Promise<void> => {
  const params = GetTodoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [todo] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, params.data.id));

  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }

  res.json(GetTodoResponse.parse(todo));
});

router.patch("/todos/:id", async (req, res): Promise<void> => {
  const params = UpdateTodoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTodoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.priority !== undefined) updateData.priority = parsed.data.priority;
  if (parsed.data.completed !== undefined) updateData.completed = parsed.data.completed;
  if (parsed.data.dueDate !== undefined) updateData.dueDate = parsed.data.dueDate;

  const [todo] = await db
    .update(todosTable)
    .set(updateData)
    .where(eq(todosTable.id, params.data.id))
    .returning();

  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }

  res.json(UpdateTodoResponse.parse(todo));
});

router.delete("/todos/:id", async (req, res): Promise<void> => {
  const params = DeleteTodoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [todo] = await db
    .delete(todosTable)
    .where(eq(todosTable.id, params.data.id))
    .returning();

  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/todos/:id/complete", async (req, res): Promise<void> => {
  const params = ToggleTodoCompleteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }

  const [todo] = await db
    .update(todosTable)
    .set({ completed: !existing.completed })
    .where(eq(todosTable.id, params.data.id))
    .returning();

  res.json(ToggleTodoCompleteResponse.parse(todo));
});

export default router;
