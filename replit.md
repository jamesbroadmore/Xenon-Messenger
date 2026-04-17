# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Xenon Messenger (`artifacts/xenon-messenger`)
- **Type**: react-vite
- **Preview Path**: `/`
- Privacy-first encrypted messaging platform inspired by BBM
- Dark obsidian theme with cyan/teal accents

### API Server (`artifacts/api-server`)
- **Preview Path**: `/api`
- REST API for Xenon Messenger

## Features
- Chat list with real-time stats overview
- Chat view with message bubbles and encryption indicators
- Identity manager (XEN-XXXX-XXXX format)
- Contacts management
- Settings with theme switcher
- Ghost Mode, Burn Mode, Vault Mode support

## Database Schema
- `identities` — Xenon IDs and user identity profiles
- `contacts` — Contact book entries with XID lookups
- `conversations` — Direct and group conversations
- `conversation_participants` — Conversation membership
- `messages` — All message content

## API Routes
- `/api/identities` — CRUD + activate
- `/api/contacts` — CRUD
- `/api/conversations` — CRUD + archive
- `/api/conversations/:id/messages` — CRUD
- `/api/stats/overview` — Aggregated stats
