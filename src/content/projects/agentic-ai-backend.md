---
title: "Agentic AI Backend with LangGraph: Case Study | Kumaresan K"
description: "A FastAPI backend where a LangGraph router sends each question to one of four agents, and how its uploads and SQL access were made safe."
published: "2026-12-29"
updated: "2026-12-29"
name: "Agentic AI Backend"
type: "AI agents · LangGraph"
order: 3
repo: "https://github.com/kuman002/agentic-backend"
language: "Python"
stack: ["Python", "FastAPI", "LangGraph", "LangChain", "ChromaDB", "SQLite", "Llama 3.3 (Groq)"]
---

## The problem

"Will it rain in Chennai?", "What does this document say?" and "List tomorrow's meetings" need three different tools. The person asking shouldn't have to choose one.

This backend has one chat endpoint. It decides which tool fits, runs it and returns the answer.

## Architecture

The API has two endpoints: `/upload` for a PDF and `/chat` for a question. Each question runs through a LangGraph graph:

1. A **router** asks Llama 3.3 to put the question in one of four categories.
2. The graph sends it to one agent, and that agent's answer is the reply.

The four agents are:

- **Weather** finds the city in the question and calls OpenWeather.
- **Documents** searches the uploaded PDF.
- **Meeting advice** checks the weather and says if an outdoor meeting is a good idea.
- **Database** writes a SQL query to answer questions about saved meetings.

## Engineering decisions

### One question, one agent

The graph has no loops and no agent-to-agent messages. That makes each answer easy to trace, and limits how many model calls a question can cause. The trade-off is that it can't combine two agents' answers.

### Check the document before trusting it

A vector search always returns something, even when the document doesn't cover the question. So the document agent asks the model whether the text it found answers the question. If not, it searches the web instead.

### Local embeddings

The PDF is split into chunks of 1,000 characters and embedded on the machine with `all-MiniLM-L6-v2`. Only the best three chunks are sent to the language model.

## Security considerations

A review after the first version found three problems. Each one was proved with a failing test before it was fixed:

- **Unsafe uploads.** The server used the uploaded file's own name in a path, so a crafted name could write outside the intended folder. Uploads now get a random temporary name and are always deleted afterwards.
- **A database agent that could write.** The model writes its own SQL, so a chat message could have changed or deleted data. The agent now has a read-only connection, and attaching other database files is blocked.
- **An API key sent over HTTP.** Weather requests now use HTTPS.

The general rule: limit what a model's tools can do instead of relying on the prompt.

## Tests and validation

There are 13 security tests for uploads, database access and the weather request. Twelve of them failed on the original code, and all pass now. They need no API keys. The quality of the agents' answers isn't tested yet.

## Limitations

- It has no login or rate limiting, so it's for local use, not a public server.
- It doesn't remember earlier messages.
- It keeps the uploaded document in memory, so a restart loses it.
- The meeting agent gives advice only. It doesn't save a meeting.
