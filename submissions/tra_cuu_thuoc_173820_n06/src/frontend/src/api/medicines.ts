import { api } from './client'
import type { Medicine } from '../types'
export const searchMedicines = async (name: string) =>
  (await api.get<Medicine[]>('/medicines', { params: { name: name || undefined, limit: 100 } })).data
export const getMedicine = async (id: number) =>
  (await api.get<Medicine>(`/medicines/${id}`)).data
export const getMedicineDetail = async (id: number) =>
  (await api.get<{ medicine: Medicine; alternatives: Medicine[] }>(`/medicines/${id}/detail-with-alternatives`)).data
export const getSearchHistory = async (params?: { skip?: number; limit?: number }) =>
  (await api.get('/medicines/history/list', { params })).data
export const deleteSearchHistory = async (id: number) => (await api.delete(`/medicines/history/${id}`)).data

/** Nhận diện thuốc từ ảnh vỏ hộp hoặc vỉ thuốc. */
export const identifyMedicineByImage = async (file: File) => {
  const body = new FormData()
  body.append('file', file)
  return (await api.post<any>('/api/v1/medicines/identify-by-image', body)).data
}
