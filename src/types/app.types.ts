export type UserTier = 'free' | 'premium'

export interface UserTierInfo {
  id: string
  userId: string
  tier: UserTier
  monthlyRequestLimit: number
  requestsUsedThisMonth: number
  createdAt: string
  updatedAt: string
  tierUpgradedAt: string | null
}

export interface Document {
  id: string
  userId: string
  filename: string
  filePath: string
  fileSize: number | null
  fileType: string | null
  extractedText: string | null
  textLength: number | null
  languageDetected: string | null
  status: 'processing' | 'ready' | 'error'
  processingError: string | null
  documentHash: string | null
  createdAt: string
  processedAt: string | null
  updatedAt: string
}

export interface AIResponse {
  responseText: string
  qualityScore: number
  cacheHit: boolean
  responseTime: number
  cost: number
  retryCount: number
}

export interface CacheMetrics {
  totalRequests: number
  cacheHits: number
  similarityHits: number
  cacheMisses: number
  totalApiCalls: number
  totalCost: number
  avoidedCost: number
  cacheHitRate: number
}
