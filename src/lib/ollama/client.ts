import type { OllamaConnectionStatus, OllamaChatRequest } from '@/types'

export const DEFAULT_OLLAMA_URL = 'http://localhost:11434'
export const DEFAULT_OLLAMA_MODEL = 'qwen2.5'

export interface OllamaModel {
  name: string
  modified_at?: string
  size?: number
}

/**
 * Check if Ollama is reachable and list available models.
 */
export async function checkOllamaHealth(
  baseUrl = DEFAULT_OLLAMA_URL,
): Promise<{ status: OllamaConnectionStatus; models: OllamaModel[] }> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return { status: 'disconnected', models: [] }
    const data = (await res.json()) as { models?: OllamaModel[] }
    return { status: 'connected', models: data.models ?? [] }
  } catch {
    return { status: 'disconnected', models: [] }
  }
}

/**
 * Stream chat completion from Ollama.
 * Returns the raw Response for streaming consumption.
 */
export async function streamChat(
  baseUrl: string,
  request: OllamaChatRequest,
): Promise<Response> {
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    throw new Error(`Ollama chat failed: ${res.status} ${res.statusText}`)
  }

  return res
}
