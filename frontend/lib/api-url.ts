export function normalizeApiBaseUrl(value: string): string {
  const origin = value.trim().replace(/\/+$/, '')
  const originWithoutVersion = origin.replace(/(?:\/api\/v1)+$/i, '')
  return `${originWithoutVersion}/api/v1`
}
