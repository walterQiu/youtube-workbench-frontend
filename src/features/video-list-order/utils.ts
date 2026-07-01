import type { SnapshotItem } from '../../types/snapshot'

export type ComparisonRow = {
  item: SnapshotItem
  originalPosition: number
  targetPosition: number
  changed: boolean
}

export type OrderSourceKey = number | 'mock'

export type OrderState = {
  sourceKey: OrderSourceKey
  items: SnapshotItem[]
}

export function getDisplayTitle(item: SnapshotItem) {
  return item.video.title || item.captured_title || 'Unavailable video'
}

export function getDisplayChannel(item: SnapshotItem) {
  return item.video.channel_title || item.captured_channel_title || 'Unknown channel'
}

export function getDisplayThumbnail(item: SnapshotItem) {
  return item.video.thumbnail_url || item.captured_thumbnail_url
}

export function hasOrderChanged(
  baseOrderItems: SnapshotItem[],
  currentOrderItems: SnapshotItem[],
) {
  return baseOrderItems.some(
    (item, index) => item.id !== currentOrderItems[index]?.id,
  )
}

export function getComparisonRows(
  originalItems: SnapshotItem[],
  targetOrderItems: SnapshotItem[],
): ComparisonRow[] {
  return targetOrderItems.map((item, index) => {
    const originalIndex = originalItems.findIndex(
      (originalItem) => originalItem.id === item.id,
    )

    return {
      item,
      originalPosition: originalIndex + 1,
      targetPosition: index + 1,
      changed: originalIndex !== index,
    }
  })
}
