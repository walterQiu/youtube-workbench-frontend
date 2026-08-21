import { apiClient } from './client'
import type { Snapshot, SnapshotItem } from '../types/snapshot'

export type HealthResponse = {
  status: 'ok'
}

export type CreateTargetSnapshotItemRequest = {
  source_item_id: number
}

export type CreateTargetSnapshotRequest = {
  name: string
  items: CreateTargetSnapshotItemRequest[]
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

export async function createTargetSnapshot(
  sourceSnapshotId: number,
  payload: CreateTargetSnapshotRequest,
) {
  const response = await apiClient.post<Snapshot>(
    `snapshots/${sourceSnapshotId}/targets/`,
    payload,
  )
  return response.data
}
