const tokenStorageKey = 'cfpo_admin_token'

export function getAdminToken(): string {
  return localStorage.getItem(tokenStorageKey) ?? ''
}

export function setAdminToken(token: string): void {
  localStorage.setItem(tokenStorageKey, token)
}

export function clearAdminToken(): void {
  localStorage.removeItem(tokenStorageKey)
}
