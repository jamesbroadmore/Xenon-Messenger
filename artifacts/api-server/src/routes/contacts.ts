import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateContactBody } from "@workspace/api-zod";

const router = Router();

router.get("/contacts", async (req, res) => {
  const contacts = await db
    .select()
    .from(contactsTable)
    .orderBy(contactsTable.addedAt);
  res.json(
    contacts.map((c) => ({
      ...c,
      addedAt: c.addedAt.toISOString(),
      lastSeen: c.lastSeen?.toISOString() ?? null,
    })),
  );
});

router.post("/contacts", async (req, res) => {
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [contact] = await db
    .insert(contactsTable)
    .values({
      xid: parsed.data.xid,
      displayName: parsed.data.displayName,
      isOnline: false,
    })
    .returning();

  res.status(201).json({
    ...contact,
    addedAt: contact.addedAt.toISOString(),
    lastSeen: contact.lastSeen?.toISOString() ?? null,
  });
});

router.delete("/contacts/:id", async (req, res) => {
  await db.delete(contactsTable).where(eq(contactsTable.id, req.params.id));
  res.status(204).send();
});

export default router;
