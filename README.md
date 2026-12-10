<a href="#">
  <img alt="Chatbot" src="app/(chat)/opengraph-image.png">
  <h1 align="center">Chatbot</h1>
</a>

<p align="center">
  Chatbot is a free, open-source template built with Next.js and the AI SDK for building a chatbot workspace with a large canvas, voice, file handling, and approval-based AI actions.
</p>

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#model-providers"><strong>Model Providers</strong></a> ·
  <a href="#deploy-your-own"><strong>Deploy Your Own</strong></a> ·
  <a href="#environment-variables"><strong>Environment Variables</strong></a>
</p>
<br/>

## Features

- Next.js App Router
- AI SDK for chat, structured outputs, and tool calls
- tldraw canvas workspace
- Browser-native voice input/output
- Manual editing with approval-based AI actions
- File upload and download
- Supabase storage and database
- Gemini and OpenRouter model support

## Model Providers

This app uses direct model providers instead of Vercel AI Gateway.

- Gemini is the primary provider
- OpenRouter is the secondary provider

Models are configured in `lib/ai/models.ts`, and provider routing is handled in `lib/ai/providers.ts`.

### Supported environment variables

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `OPENROUTER_API_KEY`

## Deploy Your Own

Deploy on Vercel by forking the repo, connecting GitHub, and importing the project into Vercel.

## Environment Variables

Required:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `OPENROUTER_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `AUTH_SECRET`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `POSTGRES_URL`

## Running locally

Install dependencies, set environment variables, then run the app.

```bash
pnpm install
pnpm dev
