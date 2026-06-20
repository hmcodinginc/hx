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
  signal?: AbortSignal,
): Promise<Response> {
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })

  if (!res.ok) {
    throw new Error(`Ollama chat failed: ${res.status} ${res.statusText}`)
  }

  return res
}

interface OllamaStreamChunk {
  message?: { content?: string }
  done?: boolean
}

/**
 * Parse Ollama NDJSON streaming response into accumulated content.
 */
export async function parseOllamaStream(
  response: Response,
  onToken: (chunk: string, full: string) => void,
): Promise<string> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body from Ollama')

  const decoder = new TextDecoder()
  let full = ''
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const json = JSON.parse(line) as OllamaStreamChunk
        const token = json.message?.content ?? ''
        if (token) {
          full += token
          onToken(token, full)
        }
      } catch {
        /* skip malformed line */
      }
    }
  }

  return full
}
