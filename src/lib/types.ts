export type Role = "admin" | "worker"

export interface Company {
  id: string
  name: string
  logo_url: string | null
  primary_color: string
  background_color: string | null
  invite_code: string
  created_at: string
}

export interface Profile {
  id: string
  company_id: string | null
  role: Role
  full_name: string
  email: string
  avatar_url: string | null
  created_at: string
  company?: Company
}

export interface TimeEntry {
  id: string
  user_id: string
  company_id: string
  date: string
  hours: number
  description: string
  project: string | null
  created_at: string
  profile?: Profile
}

export interface DashboardStats {
  totalUsers: number
  totalHoursThisMonth: number
  totalHoursToday: number
  activeUsersToday: number
  recentEntries: TimeEntry[]
  topWorkers: { profile: Profile; hours: number }[]
  hoursPerDay: { date: string; hours: number }[]
}
