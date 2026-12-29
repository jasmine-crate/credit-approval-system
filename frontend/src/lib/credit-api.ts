import axios from "axios"

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? ""}/api/v1`,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export type Role = "manager" | "approver" | "admin"

export type AppUser = {
  id: string
  email: string
  full_name?: string | null
  is_active?: boolean
  is_superuser?: boolean
  role?: Role | string
}

export type Customer = {
  id: string
  name: string
  id_card_masked: string
  phone: string
  city?: string | null
  occupation?: string | null
  monthly_income?: string | number | null
  created_by?: string | null
  created_at?: string | null
}

export type CustomerCreate = {
  name: string
  id_card: string
  phone: string
  city?: string | null
  occupation?: string | null
  monthly_income?: number | null
}

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "auto_review"
  | "pending_manual"
  | "approved"
  | "rejected"
  | "disbursed"
  | "settled"

export type LoanApplication = {
  id: string
  customer_id: string
  amount: string | number
  term_months: number
  purpose: string
  status: ApplicationStatus | string
  submitted_by?: string | null
  submitted_at?: string | null
  decided_by?: string | null
  decided_at?: string | null
  created_at?: string | null
}

export type ApprovalRecord = {
  id: string
  application_id: string
  action: string
  comment?: string | null
  operator_id?: string | null
  created_at?: string | null
}

export type RiskAssessment = {
  id: string
  application_id: string
  engine_version: string
  score?: number | null
  level: string
  reasons?: {
    hard_rules?: Array<{
      rule?: string
      triggered?: boolean
      detail?: string
    }>
    score_breakdown?: {
      payment_ratio?: number
      occupation?: number
      history?: number
    }
    monthly_payment?: number
    payment_income_ratio?: number
    prior_applications?: number
    llm_advice?: string
  } | null
  created_at?: string | null
}

export type RepaymentPlan = {
  id: string
  application_id: string
  period_no: number
  due_date: string
  amount: string | number
  status: string
}

type ListResponse<T> = { data: T[]; count: number }

export async function fetchMe() {
  const { data } = await api.get<AppUser>("/users/me")
  return data
}

export async function fetchCustomers() {
  const { data } = await api.get<ListResponse<Customer>>("/customers/", {
    params: { limit: 100 },
  })
  return data
}

export async function fetchCustomer(id: string) {
  const { data } = await api.get<Customer>(`/customers/${id}`)
  return data
}

export async function createCustomer(body: CustomerCreate) {
  const { data } = await api.post<Customer>("/customers/", body)
  return data
}

export async function fetchApplications(status?: string) {
  const { data } = await api.get<ListResponse<LoanApplication>>(
    "/applications/",
    { params: { limit: 100, status } },
  )
  return data
}

export async function fetchApplication(id: string) {
  const { data } = await api.get<LoanApplication>(`/applications/${id}`)
  return data
}

export async function createApplication(body: {
  customer_id: string
  amount: number
  term_months: number
  purpose: string
}) {
  const { data } = await api.post<LoanApplication>("/applications/", body)
  return data
}

export async function submitApplication(id: string) {
  const { data } = await api.post<LoanApplication>(`/applications/${id}/submit`)
  return data
}

export async function decideApplication(
  id: string,
  action: "approve" | "reject" | "escalate",
  comment?: string,
) {
  const { data } = await api.post<LoanApplication>(
    `/applications/${id}/decide`,
    null,
    { params: { action, comment: comment || undefined } },
  )
  return data
}

export async function disburseApplication(id: string) {
  const { data } = await api.post<ListResponse<RepaymentPlan>>(
    `/applications/${id}/schedule`,
  )
  return data
}

export async function fetchSchedule(id: string) {
  const { data } = await api.get<ListResponse<RepaymentPlan>>(
    `/applications/${id}/schedule`,
  )
  return data
}

export async function settleApplication(id: string) {
  const { data } = await api.post<LoanApplication>(`/applications/${id}/settle`)
  return data
}

export async function fetchRecords(id: string) {
  const { data } = await api.get<ListResponse<ApprovalRecord>>(
    `/applications/${id}/records`,
  )
  return data
}

export async function fetchRisk(id: string) {
  const { data } = await api.get<ListResponse<RiskAssessment>>(
    `/applications/${id}/risk`,
  )
  return data
}
