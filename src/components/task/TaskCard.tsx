import { useNavigate } from 'react-router-dom'
import { CalendarClock, Clock, PlayCircle, CheckCircle2, Eye } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { PriorityBadge, StatusBadge } from '../ui/Badge'
import { ProgressBar } from '../ui'
import { formatDate, formatTime } from '../../lib/utils'
import type { Task } from '../../types'

interface TaskCardProps {
  task: Task
  basePath: string
  compact?: boolean
  onStart?: (task: Task) => void
  onMarkInProgress?: (task: Task) => void
  onComplete?: (task: Task) => void
}

export function TaskCard({ task, basePath, compact, onStart, onMarkInProgress, onComplete }: TaskCardProps) {
  const navigate = useNavigate()
  const showStart = task.status === 'pending' || task.status === 'overdue'

  return (
    <Card className="p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
        <PriorityBadge value={task.priority} />
      </div>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge value={task.status} />
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <CalendarClock className="h-3.5 w-3.5" />
          {formatDate(task.dueDate)}
        </span>
        {task.dueTime && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {formatTime(task.dueTime)}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={task.progress} className="flex-1" />
        <span className="text-xs font-bold text-slate-600">{task.progress}%</span>
      </div>

      {!compact && (
        <div className="mt-4 flex flex-wrap gap-2">
          {showStart && onStart && (
            <Button size="sm" variant="secondary" icon={<PlayCircle className="h-4 w-4" />} onClick={() => onStart(task)}>
              Start Task
            </Button>
          )}
          {task.status === 'pending' && onMarkInProgress && (
            <Button size="sm" variant="outline" onClick={() => onMarkInProgress(task)}>
              Mark In Progress
            </Button>
          )}
          {(task.status === 'in_progress' || task.status === 'overdue') && onComplete && (
            <Button size="sm" variant="primary" icon={<CheckCircle2 className="h-4 w-4" />} onClick={() => onComplete(task)}>
              Mark Completed
            </Button>
          )}
          <Button size="sm" variant="ghost" icon={<Eye className="h-4 w-4" />} onClick={() => navigate(`${basePath}/${task.id}`)}>
            View Details
          </Button>
        </div>
      )}
    </Card>
  )
}
