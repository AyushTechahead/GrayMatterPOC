
import type {
  ContentItem,
  NewsRequest,
  ResearchRequest,
  LearnRequest,
  FeedbackRequest,
  FeedbackResponse,
  UserPreferences,
  TrendingResponse,
  RecommendedSkillResponse,
  AdminStats,
  ContentItemUpdate
} from '../types'

export const API_BASE = 'http://localhost:8000/api'

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'APIError'
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new APIError(res.status, text || `HTTP ${res.status}: ${res.statusText}`)
  }
  return res.json()
}

export async function api<T = any>(path: string, body?: any, adminToken?: string): Promise<T> {
  try {
    const isAdmin = path.startsWith('/admin')
    const res = await fetch(API_BASE + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(isAdmin && adminToken ? {'Authorization': `Bearer ${adminToken}`} : {})
      },
      body: body ? JSON.stringify(body) : undefined
    })
    return handleResponse<T>(res)
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function apiAdmin<T = any>(
  path: string,
  method: 'GET' | 'PUT' = 'GET',
  body?: any,
  adminToken?: string
): Promise<T> {
  try {
    const res = await fetch(API_BASE + '/admin' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? {'Authorization': `Bearer ${adminToken}`} : {})
      },
      body: body ? JSON.stringify(body) : undefined
    })
    return handleResponse<T>(res)
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Typed API functions
export const apiClient = {
  // User endpoints
  searchNews: (data: NewsRequest) => api<ContentItem[]>('/search/news', data),
  searchResearch: (data: ResearchRequest) => api<ContentItem[]>('/search/research', data),
  learnRoadmap: (data: LearnRequest) => api<ContentItem>('/learn/roadmap', data),
  learnQuiz: (data: LearnRequest) => api<ContentItem>('/learn/quiz', data),
  submitFeedback: (data: FeedbackRequest) => api<FeedbackResponse>('/feedback', data),
  
  // Personalization endpoints
  getPreferences: () => api<UserPreferences>('/personalization/preferences'),
  getTrending: () => api<TrendingResponse>('/personalization/trending'),
  getRecommendedSkill: (topic: string) => 
    api<RecommendedSkillResponse>(`/personalization/recommended-skill/${encodeURIComponent(topic)}`),
  
  // Admin endpoints
  adminListItems: (kind?: string, status?: string, token?: string) => {
    const qs = new URLSearchParams()
    if (kind) qs.append('kind', kind)
    if (status) qs.append('status', status)
    return apiAdmin<ContentItem[]>(`/items?${qs.toString()}`, 'GET', undefined, token)
  },
  adminGetItem: (id: number, token: string) => 
    apiAdmin<ContentItem>(`/items/${id}`, 'GET', undefined, token),
  adminUpdateItem: (id: number, data: ContentItemUpdate, token: string) => 
    apiAdmin<ContentItem>(`/items/${id}`, 'PUT', data, token),
  adminGetStats: (token: string) => 
    apiAdmin<AdminStats>('/stats', 'GET', undefined, token),
}
