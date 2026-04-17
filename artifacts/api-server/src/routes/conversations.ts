import { Router } from "express";
import { db } from "@workspace/db";
import {
  conversationsTable,
  conversationParticipantsTable,
  contactsTable,
  messagesTable,
} from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";
import { CreateConversationBody } from "@workspace/api-zod";

const router = Router();

async function getConversationWithDetails(conversationId: string) {
  const conv = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, conversationId))
    .limit(1);

  if (!conv[0]) return null;

  const participants = await db
    .select({ contactId: conversationParticipantsTable.contactId })
    .from(conversationParticipantsTable)
    .where(eq(conversationParticipantsTable.conversationId, conversationId));

  const contactIds = participants.map((p) => p.contactId);
  const contacts =
    contactIds.length > 0
      ? await db
          .select()
          .from(contactsTable)
          .where(inArray(contactsTable.id, contactIds))
      : [];

  const lastMessages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(desc(messagesTable.createdAt))
    .limit(1);

  return {
    ...conv[0],
    createdAt: conv[0].createdAt.toISOString(),
    updatedAt: conv[0].updatedAt.toISOString(),
    participants: contacts.map((c) => ({
      ...c,
      addedAt: c.addedAt.toISOString(),
      lastSeen: c.lastSeen?.toISOString() ?? null,
    })),
    lastMessage: lastMessages[0]
      ? {
          ...lastMessages[0],
          createdAt: lastMessages[0].createdAt.toISOString(),
          expiresAt: lastMessages[0].expiresAt?.toISOString() ?? null,
        }
      : null,
    unreadCount: 0,
  };
}

router.get("/conversations", async (req, res) => {
  const convs = await db
    .select()
    .from(conversationsTable)
    .orderBy(desc(conversationsTable.updatedAt));

  const result = await Promise.all(
    convs.map((c) => getConversationWithDetails(c.id)),
  );

  res.json(result.filter(Boolean));
});

router.post("/conversations", async (req, res) => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [conv] = await db
    .insert(conversationsTable)
    .values({
      type: parsed.data.type,
      name: parsed.data.name ?? null,
      burnMode: parsed.data.burnMode ?? false,
      burnAfterSeconds: parsed.data.burnAfterSeconds ?? null,
    })
    .returning();

  if (parsed.data.participantIds.length > 0) {
    await db.insert(conversationParticipantsTable).values(
      parsed.data.participantIds.map((contactId) => ({
        conversationId: conv.id,
        contactId,
      })),
    );
  }

  const result = await getConversationWithDetails(conv.id);
  res.status(201).json(result);
});

router.get("/conversations/:id", async (req, res) => {
  const result = await getConversationWithDetails(req.params.id);
  if (!result) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.json(result);
});

router.delete("/conversations/:id", async (req, res) => {
  await db
    .delete(conversationsTable)
    .where(eq(conversationsTable.id, req.params.id));
  res.status(204).send();
});

router.post("/conversations/:id/archive", async (req, res) => {
  const [conv] = await db
    .update(conversationsTable)
    .set({ isArchived: true, updatedAt: new Date() })
    .where(eq(conversationsTable.id, req.params.id))
    .returning();

  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const result = await getConversationWithDetails(conv.id);
  res.json(result);
});

export default router;
