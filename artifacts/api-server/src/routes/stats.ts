import { Router } from "express";
import { db } from "@workspace/db";
import {
  conversationsTable,
  messagesTable,
  contactsTable,
  identitiesTable,
} from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/stats/overview", async (req, res) => {
  const [convCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(conversationsTable);
  const [msgCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(messagesTable);
  const [contactCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(contactsTable);
  const [identityCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(identitiesTable);

  res.json({
    totalConversations: Number(convCount.count),
    totalMessages: Number(msgCount.count),
    totalContacts: Number(contactCount.count),
    unreadMessages: 0,
    identityCount: Number(identityCount.count),
  });
});

export default router;
