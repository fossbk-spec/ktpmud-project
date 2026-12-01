import { api } from './client'
import type { OcrResponse, InteractionResult } from '../types'

export interface PrescriptionMedicineEdit {
  prescription_name: string | null
  user_verified?: boolean
  brand_name?: string | null
  active_ingredient?: string | null
  name_alternatives?: string[]
  strength?: string | null
  strength_raw?: string | null
  dosage_form?: string | null
  quantity?: string | null
  quantity_unit?: string | null
  usage?: string | null
  note?: string | null
  confirmed_medicine_id?: number | null
}

export interface HistoryItem {
  id: number
  operation_type: string
  original_filename?: string | null
  content_type?: string | null
  result_text?: string | null
  result_summary?: string | null
  status?: string
  error_message?: string | null
  created_at?: string
  profile_id?: number | null
  prescription_date?: string | null
  has_image: boolean
}

export async function scanPrescription(file: File, profileId?: number | null) {
  const body = new FormData()
  body.append('file', file)
  if (profileId != null) body.append('profile_id', String(profileId))
  return (await api.post<OcrResponse>('/api/v1/ocr/scan', body)).data
}
export async function checkInteractions(medicineIds: number[]) {
  return (await api.post<InteractionResult>('/api/v1/interactions/check', { medicine_ids: medicineIds })).data
}
export const getScanHistory = async (params?: { skip?: number; limit?: number; operation_type?: string }) =>
  (await api.get<{ total: number; items: HistoryItem[] }>('/api/v1/history', { params })).data
export const getHistoryDetail = async (id: number): Promise<HistoryItem> =>
  (await api.get(`/api/v1/history/${id}`)).data
export const getHistoryImageUrl = (id: number) => `${api.defaults.baseURL}/api/v1/history/${id}/image`
export const deleteHistory = async (id: number) => (await api.delete(`/api/v1/history/${id}`)).data
export const updateOcrMedicines = async (id: number, medicines: PrescriptionMedicineEdit[], explain = false) =>
  (await api.put(`/api/v1/history/${id}/medicines`, { medicines }, { params: { explain } })).data
export const checkMultiplePrescriptions = async (historyIds: number[]) =>
  (await api.post('/api/v1/interactions/check-multiple-prescriptions', { history_ids: historyIds })).data


export interface DrugSuggestion {
  text: string
  kind: 'product' | 'ingredient'
  match: 'exact' | 'prefix' | 'word' | 'fuzzy' | string
  ingredients: string[]
  strengths: string[]
  product_count: number
  product_ids: number[]
}

export async function suggestDrugs(query: string, limit = 8): Promise<{ query: string; suggestions: DrugSuggestion[] }> {
  return (await api.get('/api/v1/drugs/suggest', { params: { q: query, limit } })).data
}

export async function analyzeManualPrescription(medicines: PrescriptionMedicineEdit[]) {
  return (await api.post('/api/v1/interactions/analyze', { medicines })).data
}

export async function createManualPrescription(payload: { medicines: PrescriptionMedicineEdit[]; profile_id?: number | null; prescription_date?: string | null; note?: string | null }) {
  return (await api.post<OcrResponse>('/api/v1/prescriptions/manual', payload)).data
}
