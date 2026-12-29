---
title: "DB-Native RAG Chatbot Widget: Case Study | Kumaresan K"
description: "How a chatbot stays in sync with PostgreSQL using triggers, a Redis queue and pgvector, and how a default-deny field list protects private data."
published: "2026-12-29"
updated: "2026-12-29"
name: "DB-Native RAG Chatbot Widget"
type: "AI · Backend · Change Data Capture"
order: 1
repo: "https://github.com/kuman002/db-native-rag-widget"
language: "TypeScript"
stack: ["TypeScript", "PostgreSQL", "pgvector", "Redis", "BullMQ", "Drizzle ORM", "Docker"]
---

## The problem

A website chatbot usually learns from crawled pages or uploaded files. When a price or a policy changes in the database, the chatbot keeps giving the old answer until someone crawls or uploads again.

This project uses the database itself as the source. When a row changes, the chatbot's knowledge should change too, without copying private columns along the way.

## Architecture

1. A PostgreSQL trigger fires on every insert, update and delete, and sends a small message with `pg_notify`.
2. A listener checks the message and adds a job to a BullMQ queue in Redis.
3. A worker loads the row, keeps only the allowed fields, and turns them into text.
4. An embedding model converts the text into a vector, stored in PostgreSQL with pgvector and an HNSW index.
5. When a visitor asks a question, the API finds the closest records and streams an answer to the chat widget with server-sent events.

The widget is one script tag. It runs inside a shadow root, so the website's styles and the widget's styles don't affect each other.

## Engineering decisions

### Send the row's ID, not its data

The trigger message has only the tenant, table, operation, record ID and time. The worker reads the current row when it runs the job. No private data passes through the notification or the queue, and a late job still sees the newest values.

```sql
payload := json_build_object(
  'tenantId', COALESCE(tenant_val, 'default'),
  'table', TG_TABLE_NAME,
  'operation', TG_OP,
  'recordId', record_id
);
PERFORM pg_notify('rag_cdc_channel', payload::text);
```

### LISTEN/NOTIFY instead of logical replication

`LISTEN/NOTIFY` needs no replication slot and no extra service. The cost is that PostgreSQL doesn't keep messages for a listener that is offline.

To cover that gap, the listener reconnects with increasing delays, then looks for rows whose `updated_at` is newer than the moment it lost the connection, minus one minute. It also finds vectors whose source row is gone.

### Skip work that changes nothing

Several quick edits to one record become one job, because jobs are delayed briefly and deduplicated by record. The worker also stores a SHA-256 hash of the text. If the hash hasn't changed, it skips the embedding call.

## Security considerations

- **Default deny.** A table with no allowed-field list is never read, and any vector left from it is removed when a change arrives.
- **Sensitive names are refused.** Fields with names like `password`, `token` or `card_number` can't be added to the list at all.
- **Tenants are separated.** Every vector search filters by tenant, and a request with no tenant key is rejected instead of falling back to a default.
- **Requests are limited** by size, message length, allowed origin, and rate per tenant and IP address.

## Answers stay close to the data

The API uses only records above a similarity threshold, 0.70 by default. If nothing passes, it returns a fixed "we don't have that information" reply and never calls the language model.

## Tests and validation

The project has 68 tests in 22 files, covering units, integration and one end-to-end flow. The integration tests use a real PostgreSQL and Redis. The embedding and language models are mocked, so the tests check the pipeline, not the quality of the answers.

## Limitations

- It works with PostgreSQL only.
- Catching up after a lost connection depends on each table keeping `updated_at` correct.
- When a table is removed from the allowed list, its old vectors stay until each row changes.
- If Redis is down, the rate limiter lets requests through.
- It's a prototype. It hasn't been load-tested or deployed publicly.
