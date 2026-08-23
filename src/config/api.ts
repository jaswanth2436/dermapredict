export function isStaticDeployment(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname

  // Static/CDN deployments
  if (host.endsWith('.github.io') || host.endsWith('.netlify.app') || host.endsWith('.vercel.app')) {
    return true
  }

  // Capacitor native Android/iOS — no backend server available on the device
  const isCapacitorNative = Boolean(
    (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
  )
  if (isCapacitorNative) return true

  return false
}

export function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL
  if (configured && configured.trim()) {
    return configured.replace(/\/$/, '')
  }

  if (typeof window !== 'undefined') {
    if (isStaticDeployment()) {
      return '' // no server available on static hosts
    }

    const isCapacitorNative = Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())
    const hostname = window.location.hostname

    if (isCapacitorNative && (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0')) {
      return 'http://10.0.2.2:4000'
    }

    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
      return 'http://localhost:4000'
    }

    if (hostname && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(hostname)) {
      return `http://${hostname}:4000`
    }
  }

  return 'http://localhost:4000'
}
