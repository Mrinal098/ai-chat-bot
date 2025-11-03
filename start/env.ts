/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  APP_KEY: Env.schema.string(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']),

  /*
  |----------------------------------------------------------
  | Variables for configuring database connection
  |----------------------------------------------------------
  */
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string(),

  LLM_PROVIDER: Env.schema.string(),

  OPENAI_API_KEY: Env.schema.string.optional(),
  OPENAI_MODEL: Env.schema.string.optional(),

  OLLAMA_BASE_URL: Env.schema.string.optional(),
  OLLAMA_MODEL: Env.schema.string.optional(),

  GEMINI_API_KEY: Env.schema.string.optional(),
  GEMINI_MODEL: Env.schema.string.optional(),

  ANTHROPIC_API_KEY: Env.schema.string.optional(),
  ANTHROPIC_MODEL: Env.schema.string.optional(),

  LANGSMITH_TRACING: Env.schema.boolean.optional(),
  LANGSMITH_ENDPOINT: Env.schema.string.optional(),
  LANGSMITH_API_KEY: Env.schema.string.optional(),
  LANGSMITH_PROJECT: Env.schema.string.optional(),
  LANGCHAIN_CALLBACKS_BACKGROUND: Env.schema.boolean.optional(),
})
