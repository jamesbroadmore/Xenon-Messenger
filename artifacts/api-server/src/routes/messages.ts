import { Router } from "express";
import { db } from "@workspace/db";
import { messagesTable, conversationsTable, identitiesTable } from "@workspace/db";
import { eq, lt, desc } from "drizzle-orm";
import { SendMessageBody, ListMessagesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/conversations/:id/messages", async (req, res) => {
  const parsed = ListMessagesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 50) : 50;
  const before = parsed.success ? parsed.data.before : undefined;

  let query = db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, req.params.id))
    .orderBy(desc(messagesTable.createdAt))
    .limit(limit);

  const messages = await query;

  res.json(
    messages.reverse().map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      expiresAt: m.expiresAt?.toISOString() ?? null,
    })),
  );
});

router.post("/conversations/:id/messages", async (req, res) => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const activeIdentities = await db
    .select()
    .from(identitiesTable)
    .where(eq(identitiesTable.isActive, true))
    .limit(1);

  const activeIdentity = activeIdentities[0];
  const senderId = activeIdentity?.id ?? "unknown";
  const senderXid = activeIdentity?.xid ?? "XEN-ANON-ANON";

  const [message] = await db
    .insert(messagesTable)
    .values({
      conversationId: req.params.id,
      senderId,
      senderXid,
      content: parsed.data.content,
      type: (parsed.data.type as "text" | "image" | "file" | "audio") ?? "text",
      status: "delivered",
      isMine: true,
    })
    .returning();

  await db
    .update(conversationsTable)
    .set({ updatedAt: new Date() })
    .where(eq(conversationsTable.id, req.params.id));

  res.status(201).json({
    ...message,
    createdAt: message.createdAt.toISOString(),
    expiresAt: message.expiresAt?.toISOString() ?? null,
  });
});

router.delete("/conversations/:id/messages/:messageId", async (req, res) => {
  await db
    .delete(messagesTable)
    .where(eq(messagesTable.id, req.params.messageId));
  res.status(204).send();
});

export default router;
