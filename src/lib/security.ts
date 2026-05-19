const ATTEMPT_KEY = 'epoch_attempts'
const LOCKOUT_KEY = 'epoch_lockout'
const MAX_ATTEMPTS = 5
const BASE_LOCKOUT_MS = 30_000

export function recordFailedAttempt(): { locked: boolean; waitMs: number } {
  const attempts = getAttempts() + 1
  sessionStorage.setItem(ATTEMPT_KEY, String(attempts))

  if (attempts >= MAX_ATTEMPTS) {
    const waitMs = BASE_LOCKOUT_MS * Math.pow(2, attempts - MAX_ATTEMPTS)
    const until = Date.now() + waitMs
    sessionStorage.setItem(LOCKOUT_KEY, String(until))
    return { locked: true, waitMs }
  }
  return { locked: false, waitMs: 0 }
}

export function clearAttempts(): void {
  sessionStorage.removeItem(ATTEMPT_KEY)
  sessionStorage.removeItem(LOCKOUT_KEY)
}

export function getLockoutStatus(): { locked: boolean; remainingMs: number } {
  const until = parseInt(sessionStorage.getItem(LOCKOUT_KEY) ?? '0')
  const now = Date.now()
  if (until > now) return { locked: true, remainingMs: until - now }
  if (until !== 0) sessionStorage.removeItem(LOCKOUT_KEY)
  return { locked: false, remainingMs: 0 }
}

export function getAttempts(): number {
  return parseInt(sessionStorage.getItem(ATTEMPT_KEY) ?? '0')
}

export function validatePinInput(pin: string): boolean {
  return /^\d{4,8}$/.test(pin)
}

export function sanitizeText(s: string, maxLen = 10_000): string {
  return s.slice(0, maxLen)
}

export function sanitizeTitle(s: string): string {
  return s.replace(/[<>]/g, '').slice(0, 200)
}

export function sanitizeTags(tags: string[]): string[] {
  return tags.slice(0, 20).map((t) => t.replace(/[^a-zA-Z0-9-_]/g, '').slice(0, 50))
}
