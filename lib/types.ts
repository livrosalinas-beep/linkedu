export interface Link {
  id: string
  url: string
  title: string
  excerpt: string | null
  image_url: string | null
  domain: string | null
  subject: string | null
  level: string | null
  material_type: string | null
  tags: string[]
  likes_count: number
  rating_sum: number
  rating_count: number
  created_at: string
  updated_at: string
}

export interface Subscriber {
  id: string
  name: string | null
  email: string
  confirmed: boolean
  confirm_token: string | null
  created_at: string
}

export interface Like {
  id: string
  link_id: string
  user_fingerprint: string
  created_at: string
}

export interface Rating {
  id: string
  link_id: string
  user_fingerprint: string
  stars: number
  created_at: string
}

export const SUBJECTS = [
  'Matematica',
  'Fisica',
  'Quimica',
  'Biologia',
  'Historia',
  'Geografia',
  'Portugues',
  'Pedagogia',
  'Tecnologia',
  'Ingles',
  'Artes',
  'Multidisciplinar',
] as const

export const LEVELS = [
  { value: 'fundamental', label: 'Fundamental' },
  { value: 'medio', label: 'Medio' },
  { value: 'superior', label: 'Superior' },
] as const

export const MATERIAL_TYPES = [
  { value: 'artigo', label: 'Artigo' },
  { value: 'pdf', label: 'PDF' },
  { value: 'video', label: 'Video' },
  { value: 'imagem', label: 'Imagem' },
  { value: 'outro', label: 'Outro' },
] as const
