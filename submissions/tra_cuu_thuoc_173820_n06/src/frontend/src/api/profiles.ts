import { api } from './client'

export interface Profile {
  id: number
  name: string
  note?: string | null
  created_at?: string
  prescription_count?: number
}

export interface ProfileDetail extends Profile {
  prescriptions: Array<{
    history_id: number
    filename?: string | null
    status?: string
    created_at?: string
    prescription_date?: string | null
    medicines: string[]
    has_image: boolean
  }>
}

export const getProfiles = async (): Promise<Profile[]> => (await api.get('/api/v1/profiles')).data
export const createProfile = async (name: string, note?: string) =>
  (await api.post('/api/v1/profiles', { name, note: note || null })).data
export const getProfile = async (id: number): Promise<ProfileDetail> =>
  (await api.get(`/api/v1/profiles/${id}`)).data
export const deleteProfile = async (id: number, deleteHistories = false) =>
  (await api.delete(`/api/v1/profiles/${id}`, { params: { delete_histories: deleteHistories } })).data
export const checkProfileInteractions = async (id: number, days?: number, explain = false) =>
  (await api.get(`/api/v1/profiles/${id}/interaction-check`, { params: { days, explain } })).data
export const assignHistoryToProfile = async (historyId: number, profileId: number | null) =>
  (await api.patch(`/api/v1/history/${historyId}/profile`, { profile_id: profileId })).data
