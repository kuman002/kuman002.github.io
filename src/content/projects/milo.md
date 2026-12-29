---
title: "M.I.L.O. Offline AI Assistant: Case Study | Kumaresan K"
description: "Inside M.I.L.O., a Windows voice assistant that recognizes speech on the PC, works without a cloud service and encrypts spending records."
published: "2026-12-29"
updated: "2026-12-29"
name: "M.I.L.O. Offline AI Assistant"
type: "Offline AI · Desktop automation"
order: 2
repo: "https://github.com/kuman002/M.I.L.O"
language: "Python"
stack: ["Python", "PyQt5", "faster-whisper", "pyttsx3", "SQLite", "Ollama", "cryptography"]
---

## The problem

Most voice assistants send your speech to a cloud service. That's a poor fit for personal notes, habits and spending.

M.I.L.O. (Managing Information & Lifestyle Optimizer) is a Windows desktop assistant that does this work on the PC. You can speak or type to manage tasks, reminders, habits and expenses.

## Architecture

1. **Speech to text.** `faster-whisper` transcribes on the PC. A voice activity filter drops silence before transcription.
2. **Understanding.** A parser turns the sentence into an action, such as "add an expense of 250 for food".
3. **Managers.** Separate modules handle tasks, finances and habits.
4. **Storage.** Everything is saved in a local SQLite database.
5. **Reply.** The PyQt5 window updates, and `pyttsx3` can speak the answer offline.

## Engineering decisions

### The language model is optional

If Ollama is running, a local Llama 3 model interprets the command and returns JSON. If it isn't, a rule-based parser takes over.

This keeps the assistant usable on a modest PC. The trade-off is that the rules understand fewer ways of saying the same thing.

### Optional features stay optional

Voice, screen automation, text recognition, Gmail and the local language model each need extra packages. M.I.L.O. starts without them, so a missing package turns off one feature instead of the whole app.

## Security considerations

- **Spending records are encrypted.** The type, category, amount and description are encrypted with Fernet before they reach SQLite.
- **The key is tied to the Windows account.** It is locked with Windows' own data protection (DPAPI), so a copied key file is not enough.
- **There is a way back in.** A recovery passphrase, strengthened with scrypt, protects a second copy of the key.
- **The PIN slows down guessing.** It is stored as a salted PBKDF2 hash. Every third wrong attempt in a row locks the app, first for 5 minutes, then for longer each time, up to a day.

## Tests and validation

The repository has 173 test functions in 17 files. They cover command parsing, storage, backup and restore, the PIN and key handling, voice code and automation.

Speaker recognition has been tested with a stand-in for the voice SDK, not with real voices.

## Limitations

- It runs on 64-bit Windows with Python 3.11.
- The speech model is downloaded once, on first use. After that, recognition works offline.
- Only the spending fields are encrypted. Tasks and habits are stored as plain text in the local database.
- The PIN protects against casual access. Someone who can edit the app's files can reset it.
- Gmail and speaker recognition use outside services, so they are optional.
