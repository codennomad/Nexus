// Reads NEXUS URL from storage, injects the fetch interceptor into the page
// and forwards captured session data to NEXUS backend.

chrome.storage.sync.get({ nexusUrl: 'https://nexus.codennomad.com' }, ({ nexusUrl }) => {
  // Inject interceptor into page's JS context (main world)
  const script = document.createElement('script')
  script.src = chrome.runtime.getURL('interceptor.js')
  script.dataset.nexusUrl = nexusUrl
  ;(document.head || document.documentElement).appendChild(script)
  script.remove()
})

// Receive captured session from interceptor via postMessage
window.addEventListener('message', async (e) => {
  if (e.source !== window || e.data?.source !== 'nexus-interceptor') return

  chrome.storage.sync.get({ nexusUrl: 'https://nexus.codennomad.com' }, async ({ nexusUrl }) => {
    try {
      await fetch(`${nexusUrl}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(e.data.payload),
      })
      console.log('[NEXUS] Session logged:', e.data.payload)
    } catch (err) {
      console.warn('[NEXUS] Failed to log session:', err.message)
    }
  })
})
