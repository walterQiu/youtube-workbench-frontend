import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, ListVideo } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { SnapshotItem } from '../../types/snapshot'
import {
  getDisplayChannel,
  getDisplayThumbnail,
  getDisplayTitle,
} from './utils'

type SortableVideoRowProps = {
  item: SnapshotItem
  index: number
}

export function SortableVideoRow({ item, index }: SortableVideoRowProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id })
  const thumbnailUrl = getDisplayThumbnail(item)
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <article
      className={isDragging ? 'video-row dragging' : 'video-row'}
      ref={setNodeRef}
      style={style}
    >
      <button
        aria-label={`Drag ${getDisplayTitle(item)}`}
        className="drag-handle"
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden="true" size={18} strokeWidth={2} />
      </button>

      <div className="video-position">#{index + 1}</div>

      <div className="thumbnail">
        {thumbnailUrl ? (
          <img alt="" src={thumbnailUrl} />
        ) : (
          <ListVideo aria-hidden="true" size={24} strokeWidth={1.8} />
        )}
      </div>

      <div className="video-main">
        <h3>{getDisplayTitle(item)}</h3>
        <p>{getDisplayChannel(item)}</p>
      </div>

      <span className={`availability ${item.availability}`}>
        {item.availability}
      </span>
    </article>
  )
}
