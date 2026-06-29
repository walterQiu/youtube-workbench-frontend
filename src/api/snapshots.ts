import { apiClient } from './client'
import type { Snapshot, SnapshotItem } from '../types/snapshot'

export type HealthResponse = {
  status: 'ok'
}

export async function getHealth() {
  const response = await apiClient.get<HealthResponse>('health/')
  return response.data
}

export async function listSnapshots() {
  const response = await apiClient.get<Snapshot[]>('snapshots/')
  return response.data
}

export async function getSnapshot(snapshotId: number) {
  const response = await apiClient.get<Snapshot>(`snapshots/${snapshotId}/`)
  return response.data
}

export async function listSnapshotItems(snapshotId: number) {
  const response = await apiClient.get<SnapshotItem[]>(
    `snapshots/${snapshotId}/items/`,
  )
  return response.data
}
