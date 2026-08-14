;(function () {
  const nexusUrl = document.currentScript?.dataset.nexusUrl || 'https://nexus.codennomad.com'

  // Normalize model ID → short name
  function modelName(raw) {
    if (!raw) return 'claude-sonnet'
    const r = raw.toLowerCase()
    if (r.includes('opus'))   return 'claude-opus'
    if (r.includes('haiku'))  return 'claude-haiku'
    return 'claude-sonnet'
  }

  // Extract first ~80 chars of the user prompt from request body
  async function extractTopic(init) {
    try {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body
      const msgs = body?.messages ?? body?.prompt?.messages ?? []
      const first = msgs.find(m => m.role === 'human' || m.role === 'user')
      const text = Array.isArray(first?.content)
        ? first.content.find(c => c.type === 'text')?.text ?? ''
        : (first?.content ?? '')
      return String(text).slice(0, 80).replace(/\n/g, ' ').trim() || 'Session'
    } catch { return 'Session' }
  }

  // Read SSE stream and extract model + token usage
  async function parseStream(response, topic) {
    const reader = response.body?.getReader()
    if (!reader) return

    const decoder = new TextDecoder()
    let buffer = ''
    let model = 'claude-sonnet'
    let inputTokens = 0
    let outputTokens = 0
    let messageCount = 1

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const raw = line.slice(5).trim()
          if (!raw || raw === '[DONE]') continue

          try {
            const evt = JSON.parse(raw)

            if (evt.type === 'message_start' && evt.message) {
              model = modelName(evt.message.model)
              inputTokens = evt.message.usage?.input_tokens ?? 0
              outputTokens = evt.message.usage?.output_tokens ?? 0
            }

            if (evt.type === 'message_delta' && evt.usage) {
              outputTokens = evt.usage.output_tokens ?? outputTokens
            }

            if (evt.type === 'message_stop') {
              const payload = {
                model,
                messages: messageCount,
                inputTokens,
                outputTokens,
                topic,
                ts: new Date().toISOString(),
              }
              window.postMessage({ source: 'nexus-interceptor', payload }, '*')
            }
          } catch { /* non-JSON line, skip */ }
        }
      }
    } catch (err) {
      console.warn('[NEXUS interceptor] stream read error:', err.message)
    }
  }

  // Patch fetch
  const _fetch = window.fetch.bind(window)
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input?.url ?? ''
    const response = await _fetch(input, init)

    // Only intercept Claude completion calls
    if (url.includes('/completion') && (init?.method ?? 'GET').toUpperCase() === 'POST') {
      const clone = response.clone()
      const topic = await extractTopic(init)
      parseStream(clone, topic)  // fire and forget
    }

    return response
  }

  console.log('[NEXUS] Claude interceptor active →', nexusUrl)
})()
