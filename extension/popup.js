const urlInput = document.getElementById('nexusUrl')
const saveBtn  = document.getElementById('save')
const statusEl = document.getElementById('status')
const openDash = document.getElementById('openDash')

chrome.storage.sync.get({ nexusUrl: 'https://nexus.codennomad.com' }, ({ nexusUrl }) => {
  urlInput.value = nexusUrl
  openDash.href  = nexusUrl
})

saveBtn.addEventListener('click', () => {
  const nexusUrl = urlInput.value.trim().replace(/\/$/, '')
  if (!nexusUrl) return
  chrome.storage.sync.set({ nexusUrl }, () => {
    statusEl.textContent = '✓ Saved!'
    openDash.href = nexusUrl
    setTimeout(() => { statusEl.textContent = '' }, 2000)
  })
})

openDash.addEventListener('click', (e) => {
  e.preventDefault()
  chrome.tabs.create({ url: urlInput.value.trim() })
})
