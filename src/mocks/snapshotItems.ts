import type { Snapshot, SnapshotItem } from '../types/snapshot'

export const mockSnapshot: Snapshot = {
  id: 1,
  kind: 'manual',
  name: '[mock] Liked videos snapshot',
  source_snapshot: null,
  retrieved_at: null,
  created_at: '2026-06-28T09:00:00+08:00',
  updated_at: '2026-06-28T09:00:00+08:00',
  item_count: 5,
}

export const mockSnapshotItems: SnapshotItem[] = [
  {
    id: 1,
    position: 0,
    availability: 'available',
    video: {
      id: 101,
      youtube_id: 'dQw4w9WgXcQ',
      title: 'React project walkthrough',
      channel_title: 'Frontend Notes',
      thumbnail_url: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
    },
    captured_title: 'React project walkthrough',
    captured_channel_title: 'Frontend Notes',
    captured_thumbnail_url:
      'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
  },
  {
    id: 2,
    position: 1,
    availability: 'available',
    video: {
      id: 102,
      youtube_id: 'ysz5S6PUM-U',
      title: 'Understanding TypeScript types',
      channel_title: 'Code Basics',
      thumbnail_url: 'https://img.youtube.com/vi/ysz5S6PUM-U/mqdefault.jpg',
    },
    captured_title: 'Understanding TypeScript types',
    captured_channel_title: 'Code Basics',
    captured_thumbnail_url:
      'https://img.youtube.com/vi/ysz5S6PUM-U/mqdefault.jpg',
  },
  {
    id: 3,
    position: 2,
    availability: 'unavailable',
    video: {
      id: 103,
      youtube_id: 'unavail0001',
      title: '',
      channel_title: '',
      thumbnail_url: '',
    },
    captured_title: '',
    captured_channel_title: '',
    captured_thumbnail_url: '',
  },
  {
    id: 4,
    position: 3,
    availability: 'private',
    video: {
      id: 104,
      youtube_id: 'private001',
      title: '',
      channel_title: '',
      thumbnail_url: '',
    },
    captured_title: 'Private video from saved list',
    captured_channel_title: 'Unknown channel',
    captured_thumbnail_url: '',
  },
  {
    id: 5,
    position: 4,
    availability: 'available',
    video: {
      id: 105,
      youtube_id: 'ScMzIvxBSi4',
      title: 'Building a useful dashboard layout',
      channel_title: 'Design Systems Lab',
      thumbnail_url: 'https://img.youtube.com/vi/ScMzIvxBSi4/mqdefault.jpg',
    },
    captured_title: 'Building a useful dashboard layout',
    captured_channel_title: 'Design Systems Lab',
    captured_thumbnail_url:
      'https://img.youtube.com/vi/ScMzIvxBSi4/mqdefault.jpg',
  },
]
