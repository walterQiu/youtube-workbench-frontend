export type SnapshotKind = 'original' | 'target' | 'verification' | 'manual'

export type VideoAvailability =
  | 'available'
  | 'unavailable'
  | 'deleted'
  | 'private'
  | 'unknown'

export type Snapshot = {
  id: number
  kind: SnapshotKind
  name: string
  source_snapshot: number | null
  retrieved_at: string | null
  created_at: string
  updated_at: string
  item_count: number
}

export type Video = {
  id: number
  youtube_id: string
  title: string
  channel_title: string
  thumbnail_url: string
}

export type SnapshotItem = {
  id: number
  position: number
  availability: VideoAvailability
  video: Video
  captured_title: string
  captured_channel_title: string
  captured_thumbnail_url: string
}
