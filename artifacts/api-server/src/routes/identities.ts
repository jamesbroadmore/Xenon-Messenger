import { Router } from "express";
import { db } from "@workspace/db";
import { identitiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateIdentityBody } from "@workspace/api-zod";

const router = Router();

function generateXid(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const part = () =>
    Array.from({ length: 4 }, () =>
      chars[Math.floor(Math.random() * chars.length)],
    ).join("");
  return `XEN-${part()}-${part()}`;
}

router.get("/identities", async (req, res) => {
  const identities = await db
    .select()
    .from(identitiesTable)
    .orderBy(identitiesTable.createdAt);
  res.json(
    identities.map((i) => ({
      ...i,
      createdAt: i.createdAt.toISOString(),
    })),
  );
});

router.post("/identities", async (req, res) => {
  const parsed = CreateIdentityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const xid = generateXid();
  const [identity] = await db
    .insert(identitiesTable)
    .values({
      xid,
      displayName: parsed.data.displayName,
      ghostMode: parsed.data.ghostMode ?? false,
    })
    .returning();

  res.status(201).json({
    ...identity,
    createdAt: identity.createdAt.toISOString(),
  });
});

router.get("/identities/:id", async (req, res) => {
  const [identity] = await db
    .select()
    .from(identitiesTable)
    .where(eq(identitiesTable.id, req.params.id));

  if (!identity) {
    res.status(404).json({ error: "Identity not found" });
    return;
  }

  res.json({ ...identity, createdAt: identity.createdAt.toISOString() });
});

router.delete("/identities/:id", async (req, res) => {
  await db
    .delete(identitiesTable)
    .where(eq(identitiesTable.id, req.params.id));
  res.status(204).send();
});

router.post("/identities/:id/activate", async (req, res) => {
  await db
    .update(identitiesTable)
    .set({ isActive: false })
    .where(eq(identitiesTable.isActive, true));

  const [identity] = await db
    .update(identitiesTable)
    .set({ isActive: true })
    .where(eq(identitiesTable.id, req.params.id))
    .returning();

  if (!identity) {
    res.status(404).json({ error: "Identity not found" });
    return;
  }

  res.json({ ...identity, createdAt: identity.createdAt.toISOString() });
});

export default router;
