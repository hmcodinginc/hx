import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { OllamaConnectionStatus } from '@/types'
import {
  DEFAULT_OLLAMA_MODEL,
  DEFAULT_OLLAMA_URL,
  checkOllamaHealth,
  type OllamaModel,
} from '@/lib/ollama'

interface OllamaContextValue {
  baseUrl: string
  model: string
  status: OllamaConnectionStatus
  models: OllamaModel[]
  setBaseUrl: (url: string) => void
  setModel: (model: string) => void
  recheck: () => Promise<void>
}

const OllamaContext = createContext<OllamaContextValue | null>(null)

const STORAGE_KEY = 'hx_ollama_settings'

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as { baseUrl: string; model: string }
  } catch {
    /* ignore */
  }
  return { baseUrl: DEFAULT_OLLAMA_URL, model: DEFAULT_OLLAMA_MODEL }
}

export function OllamaProvider({ children }: { children: ReactNode }) {
  const stored = loadStoredSettings()
  const [baseUrl, setBaseUrlState] = useState(stored.baseUrl)
  const [model, setModelState] = useState(stored.model)
  const [status, setStatus] = useState<OllamaConnectionStatus>('checking')
  const [models, setModels] = useState<OllamaModel[]>([])

  const persist = useCallback((url: string, m: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ baseUrl: url, model: m }))
  }, [])

  const setBaseUrl = useCallback(
    (url: string) => {
      setBaseUrlState(url)
      persist(url, model)
    },
    [model, persist],
  )

  const setModel = useCallback(
    (m: string) => {
      setModelState(m)
      persist(baseUrl, m)
    },
    [baseUrl, persist],
  )

  const recheck = useCallback(async () => {
    setStatus('checking')
    const result = await checkOllamaHealth(baseUrl)
    setModels(result.models)

    if (result.status === 'disconnected') {
      setStatus('disconnected')
      return
    }

    const hasModel = result.models.some(
      (m) => m.name === model || m.name.startsWith(`${model}:`),
    )
    setStatus(hasModel ? 'connected' : 'wrong_model')
  }, [baseUrl, model])

  useEffect(() => {
    recheck()
  }, [recheck])

  const value = useMemo(
    () => ({ baseUrl, model, status, models, setBaseUrl, setModel, recheck }),
    [baseUrl, model, status, models, setBaseUrl, setModel, recheck],
  )

  return <OllamaContext.Provider value={value}>{children}</OllamaContext.Provider>
}

export function useOllama() {
  const ctx = useContext(OllamaContext)
  if (!ctx) throw new Error('useOllama must be used within OllamaProvider')
  return ctx
}
