import { useOllama } from '@/app/providers'

export function useOllamaStatus() {
  const { status, model, baseUrl, recheck } = useOllama()
  return { status, model, baseUrl, recheck, isConnected: status === 'connected' }
}
