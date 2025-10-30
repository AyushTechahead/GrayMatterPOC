// API Types
export type SkillLevel = 'Novice' | 'Intermediate' | 'Advanced'
export type ContentKind = 'news' | 'research' | 'roadmap' | 'quiz'
export type ContentStatus = 'pending' | 'approved' | 'rejected'

export interface ContentItem {
  id: number
  kind: ContentKind
  title?: string
  source_url?: string
  skill_level: SkillLevel
  status: ContentStatus
  generated_json: string
  edits?: string | null
}

export interface NewsRequest {
  query: string
  skillLevel: SkillLevel
}

export interface ResearchRequest {
  query: string
  skillLevel: SkillLevel
}

export interface LearnRequest {
  topic: string
  skillLevel: SkillLevel
}

export interface FeedbackRequest {
  itemId: number
  kind: ContentKind
  vote: -1 | 1
}

export interface FeedbackResponse {
  ok: boolean
  message: string
  similar_content: SimilarContent[]
}

export interface SimilarContent {
  id: number
  title: string
  kind: ContentKind
}

// Parsed Content Types
export interface RoadmapData {
  topic?: string
  roadmap?: string
  sections?: RoadmapSection[]
}

export interface RoadmapSection {
  title: string
  bullets: string[]
}

export interface QuizData {
  topic?: string
  quiz?: string
  questions?: QuizQuestion[]
}

export interface QuizQuestion {
  q: string
  choices: string[]
  answer: string
  explain: string
}

export interface NewsData {
  title: string
  summary: string
  url: string
}

export interface ResearchData {
  title: string
  overview: string
  url: string
}

// Personalization Types
export interface UserPreferences {
  preferred_content_types: Record<string, number>
  disliked_content_types: Record<string, number>
  total_positive: number
  total_negative: number
}

export interface TrendingResponse {
  trending: string[]
}

export interface RecommendedSkillResponse {
  topic: string
  recommended_skill_level: SkillLevel
}

// Admin Types
export interface AdminStats {
  total: number
  approved: number
  pending: number
  rejected: number
}

export interface ContentItemUpdate {
  status?: ContentStatus
  edits?: string
}

