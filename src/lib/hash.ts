import CryptoJS from 'crypto-js'

export function generateHash(text: string): string {
  return CryptoJS.SHA256(text.toLowerCase().trim()).toString()
}

export function generateCacheKey(documentHash: string, questionHash: string): string {
  return `${documentHash}:${questionHash}`
}
