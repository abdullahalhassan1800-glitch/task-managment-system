import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Pencil,
  PlayCircle,
  Send,
  Trash2,
  UploadCloud,
  UserPlus,
} from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge, PriorityBadge, StatusBadge, TypeBadge } from '../../components/ui/Badge'
import { Avatar, EmptyState, ProgressBar } from '../../components/ui'
import { Spinner } from '../../components/ui/Spinner'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { TaskFormModal, type TaskFormValues } from '../../components/task/TaskFormModal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useEmployees } from '../../hooks/useEmployees'
import {
  changeDeadline,
  changePriority,
  deleteTask,
  duplicateTask,
  reassignTask,
  setProgress,
  setTaskStatus,
  subscribeTask,
  toggleCheckItem,
  updateTask,
} from '../../services/task.service'
import { addComment, subscribeComments } from '../../services/comment.service'
import { deleteAttachment, subscribeAttachments, uploadAttachment } from '../../services/attachment.service'
import { subscribeTaskHistory } from '../../services/task.service'
import { createNotification } from '../../services/notification.service'
import { formatBytes, formatDate, formatDateTime, formatTime, timeAgo } from '../../lib/utils'
import { PRIORITIES } from '../../lib/constants'
import type { Task, TaskAttachment, TaskComment, TaskHistoryEntry } from '../../types'

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const { employees } = useEmployees()

  const [task, setTask] = useState<Task | null | undefined>(undefined)
  const [comments, setComments] = useState<TaskComment[]>([])
  const [attachments, setAttachments] = useState<TaskAttachment[]>([])
  const [history, setHistory] = useState<TaskHistoryEntry[]>([])
  const [commentText, setCommentText] = useState('')
  const [sendingComment, setSendingComment] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [completeLoading, setCompleteLoading] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [localProgress, setLocalProgress] = useState<number | null>(null)

  const isAdmin = user?.role === 'admin'
  const employee = employees.find((e) => e.id === task?.assignedTo)

  useEffect(() => {
    if (!id) return
    const unsubs: Array<() => void> = []
    const u1 = subscribeTask(id, setTask)
    const u2 = subscribeComments(id, setComments)
    const u3 = subscribeAttachments(id, setAttachments)
    const u4 = subscribeTaskHistory(id, setHistory)
    if (u1) unsubs.push(u1)
    if (u2) unsubs.push(u2)
    if (u3) unsubs.push(u3)
    if (u4) unsubs.push(u4)
    return () => unsubs.forEach((u) => u())
  }, [id])

  useEffect(() => {
    setLocalProgress(task?.progress ?? null)
  }, [task?.progress])

  const notifyCounterpart = useCallback(
    async (type: string, title: string, message: string) => {
      if (!task || !user) return
      if (isAdmin) {
        if (employee?.uid) {
          await createNotification({ userId: employee.uid, type, title, message, taskId: task.id })
        }
      } else {
        await createNotification({ userId: task.assignedBy, type, title, message, taskId: task.id })
      }
    },
    [task, user, isAdmin, employee],
  )

  if (task === undefined) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  if (!task || task.deleted) {
    return (
      <EmptyState
        icon={<FileText className="h-6 w-6" />}
        title="Task not found"
        description="This task may have been deleted."
        action={
          <Button variant="outline" onClick={() => navigate(isAdmin ? '/admin/tasks' : '/employee/tasks')}>
            Back to tasks
          </Button>
        }
      />
    )
  }

  const basePath = isAdmin ? '/admin' : '/employee'
  const myId = user!.id

  const handleStart = async () => {
    if (!task) return
    try {
      await setTaskStatus(task.id, 'in_progress', myId, user!.fullName)
      showToast('Task started')
    } catch {
      showToast('Could not start task', 'error')
    }
  }

  const handleComplete = async () => {
    if (!task) return
    setCompleteLoading(true)
    try {
      await setTaskStatus(task.id, 'completed', myId, user!.fullName)
      await notifyCounterpart('task_completed', 'Task completed', `"${task.title}" was marked completed`)
      showToast('Task marked as completed')
      setCompleteOpen(false)
    } catch {
      showToast('Could not complete task', 'error')
    } finally {
      setCompleteLoading(false)
    }
  }

  const handleToggleCheck = async (checkId: string, done: boolean) => {
    if (!task) return
    await toggleCheckItem(task.id, checkId, done, myId, user!.fullName)
  }

  const commitProgress = async () => {
    if (!task || localProgress === null || localProgress === task.progress) return
    await setProgress(task.id, localProgress, myId, user!.fullName)
    showToast('Progress updated')
  }

  const handleComment = async () => {
    if (!task || !commentText.trim()) return
    setSendingComment(true)
    try {
      await addComment({
        taskId: task.id,
        userId: myId,
        userName: user!.fullName,
        userPhoto: user!.profilePhoto,
        text: commentText.trim(),
      })
      await notifyCounterpart('comment', 'New comment', `${user!.fullName} commented on "${task.title}"`)
      setCommentText('')
    } catch {
      showToast('Could not add comment', 'error')
    } finally {
      setSendingComment(false)
    }
  }

  const handleUpload = async (files: FileList | null) => {
    if (!task || !files || files.length === 0) return
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        await uploadAttachment({ taskId: task.id, file, uploadedBy: myId, uploadedByName: user!.fullName })
      }
      await notifyCounterpart('proof_uploaded', 'Proof uploaded', `${user!.fullName} uploaded proof for "${task.title}"`)
      showToast('Files uploaded')
    } catch {
      showToast('Upload failed', 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteAttachment = async (a: TaskAttachment) => {
    await deleteAttachment(a)
    showToast('Attachment removed', 'info')
  }

  const handleReassign = async (employeeId: string) => {
    if (!task) return
    const emp = employees.find((e) => e.id === employeeId)
    if (!emp) return
    await reassignTask({
      id: task.id,
      employeeId: emp.id,
      employeeName: emp.fullName,
      employeeUid: emp.uid,
      department: emp.department,
      by: myId,
      byName: user!.fullName,
    })
    showToast('Task reassigned')
  }

  const handleEditSubmit = async (values: TaskFormValues) => {
    if (!task) return
    setEditing(true)
    try {
      await updateTask(
        task.id,
        {
          title: values.title,
          description: values.description,
          assignedTo: values.assignedTo,
          assignedToName: values.assignedToName,
          department: values.department,
          priority: values.priority,
          taskType: values.taskType,
          startDate: values.startDate,
          dueDate: values.dueDate,
          dueTime: values.dueTime,
          estimatedHours: values.estimatedHours,
          checklist: values.checklist,
          notes: values.notes,
        },
        myId,
        user!.fullName,
      )
      if (values.assignedTo !== task.assignedTo) {
        const emp = employees.find((e) => e.id === values.assignedTo)
        if (emp) {
          await reassignTask({
            id: task.id,
            employeeId: emp.id,
            employeeName: emp.fullName,
            employeeUid: emp.uid,
            department: emp.department,
            by: myId,
            byName: user!.fullName,
          })
        }
      }
      showToast('Task updated')
      setEditOpen(false)
    } catch {
      showToast('Update failed', 'error')
    } finally {
      setEditing(false)
    }
  }

  const handleDuplicate = async () => {
    if (!task) return
    await duplicateTask(task.id, myId, user!.fullName)
    showToast('Task duplicated')
  }

  const handleDelete = async () => {
    if (!task) return
    setDeleteLoading(true)
    try {
      await deleteTask(task.id, myId, user!.fullName)
      showToast('Task deleted')
      navigate(`${basePath}/tasks`)
    } catch {
      showToast('Delete failed', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  const attachmentIcon = (a: TaskAttachment) =>
    a.type.startsWith('image/') ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(`${basePath}/tasks`)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to tasks
      </button>

      {/* Header */}
      <Card>
        <CardHeader>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{task.title}</h2>
              <PriorityBadge value={task.priority} />
              <StatusBadge value={task.status} />
              <TypeBadge value={task.taskType} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <UserPlus className="h-4 w-4" /> Assigned to <strong className="text-slate-700">{task.assignedToName}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4" /> Due {formatDate(task.dueDate)}
                {task.dueTime && <Clock className="ml-1 h-4 w-4" />}
                {task.dueTime && formatTime(task.dueTime)}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {!isAdmin && (task.status === 'pending' || task.status === 'overdue') && (
              <Button size="sm" variant="secondary" icon={<PlayCircle className="h-4 w-4" />} onClick={handleStart}>
                Start Task
              </Button>
            )}
            {!isAdmin && (task.status === 'in_progress' || task.status === 'overdue') && (
              <Button size="sm" icon={<CheckCircle2 className="h-4 w-4" />} onClick={() => setCompleteOpen(true)}>
                Mark Completed
              </Button>
            )}
            {isAdmin && (
              <>
                <Button size="sm" variant="outline" icon={<Pencil className="h-4 w-4" />} onClick={() => setEditOpen(true)}>
                  Edit
                </Button>
                <Button size="sm" variant="outline" icon={<Copy className="h-4 w-4" />} onClick={handleDuplicate}>
                  Duplicate
                </Button>
                <Button size="sm" variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => setDeleteOpen(true)}>
                  Delete
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardBody>
          {task.description ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{task.description}</p>
          ) : (
            <p className="text-sm text-slate-400">No description provided.</p>
          )}
          {task.notes && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <span className="font-bold text-slate-700">Notes: </span>
              {task.notes}
            </div>
          )}
          {task.completedAt && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="mr-1.5 inline h-4 w-4" />
              Completed on {formatDateTime(task.completedAt)} by <strong>{task.completedByName || '—'}</strong>
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Checklist */}
          <Card>
            <CardHeader>
              <CardTitle>Checklist</CardTitle>
              <Badge className="bg-slate-100 text-slate-600">
                {task.checklist.filter((c) => c.done).length}/{task.checklist.length}
              </Badge>
            </CardHeader>
            <CardBody className="space-y-2">
              {task.checklist.length === 0 ? (
                <p className="text-sm text-slate-400">No checklist items.</p>
              ) : (
                task.checklist.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleToggleCheck(item.id, !item.done)}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                        item.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300'
                      }`}
                    >
                      {item.done && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </span>
                    <span className={`text-sm ${item.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{item.title}</span>
                  </button>
                ))
              )}
            </CardBody>
          </Card>

          {/* Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
              <span className="text-sm font-bold text-slate-700">{task.progress}%</span>
            </CardHeader>
            <CardBody>
              <div className="mb-3">
                <ProgressBar value={task.progress} />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={localProgress ?? task.progress}
                  onChange={(e) => setLocalProgress(Number(e.target.value))}
                  className="flex-1 accent-indigo-600"
                />
                <Button size="sm" variant="outline" onClick={commitProgress} disabled={localProgress === task.progress}>
                  Save progress
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Attachments */}
          <Card>
            <CardHeader>
              <CardTitle>Proof / Attachments</CardTitle>
              <Badge className="bg-slate-100 text-slate-600">{attachments.length}</Badge>
            </CardHeader>
            <CardBody>
              <div className="space-y-2">
                {attachments.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      {attachmentIcon(a)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-700">{a.name}</p>
                      <p className="text-xs text-slate-400">
                        {a.uploadedByName} · {formatBytes(a.size)} · {timeAgo(a.uploadedAt)}
                      </p>
                    </div>
                    <a href={a.url} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" title="View">
                      <Eye className="h-4 w-4" />
                    </a>
                    <a href={a.url} download={a.name} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" title="Download">
                      <Download className="h-4 w-4" />
                    </a>
                    {(isAdmin || a.uploadedBy === myId) && (
                      <button onClick={() => handleDeleteAttachment(a)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                {attachments.length === 0 && (
                  <p className="text-sm text-slate-400">No attachments uploaded yet.</p>
                )}
              </div>
              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-500 transition hover:border-indigo-400 hover:text-indigo-600">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                Upload proof / file
                <input type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} disabled={uploading} />
              </label>
            </CardBody>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
              <Badge className="bg-slate-100 text-slate-600">{comments.length}</Badge>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar name={c.userName} photo={c.userPhoto} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-800">{c.userName}</span>
                        <span className="text-[11px] text-slate-400">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 rounded-xl rounded-tl-sm bg-slate-50 px-3 py-2 text-sm text-slate-700">{c.text}</p>
                    </div>
                  </div>
                ))}
                {comments.length === 0 && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <MessageSquare className="h-4 w-4" /> No comments yet.
                  </div>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Avatar name={user!.fullName} photo={user!.profilePhoto} size="sm" className="mt-1" />
                <div className="flex-1">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                  <div className="mt-1.5 flex justify-end">
                    <Button size="sm" icon={<Send className="h-4 w-4" />} onClick={handleComment} loading={sendingComment} disabled={!commentText.trim()}>
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Task Info</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Employee</p>
                <p className="mt-0.5 font-semibold text-slate-800">{task.assignedToName}</p>
                <p className="text-xs text-slate-500">{employee?.designation || task.department}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Department</p>
                <p className="mt-0.5 font-medium text-slate-700">{task.department}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Start date</p>
                <p className="mt-0.5 font-medium text-slate-700">{formatDate(task.startDate)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Due date & time</p>
                <p className="mt-0.5 font-medium text-slate-700">
                  {formatDate(task.dueDate)} {task.dueTime && `· ${formatTime(task.dueTime)}`}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Estimated time</p>
                <p className="mt-0.5 font-medium text-slate-700">{task.estimatedHours ? `${task.estimatedHours} hours` : '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Assigned by</p>
                <p className="mt-0.5 font-medium text-slate-700">{task.assignedByName}</p>
              </div>
              {isAdmin && (
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Reassign</p>
                    <select
                      value={task.assignedTo}
                      onChange={(e) => handleReassign(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Change priority</p>
                    <select
                      value={task.priority}
                      onChange={(e) => {
                        changePriority(task.id, e.target.value as Task['priority'], myId, user!.fullName)
                        showToast('Priority updated')
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Change deadline</p>
                    <input
                      type="date"
                      value={task.dueDate}
                      onChange={(e) => {
                        if (e.target.value) {
                          changeDeadline(task.id, e.target.value, task.dueTime || '', myId, user!.fullName)
                          showToast('Deadline updated')
                        }
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Task History</CardTitle>
            </CardHeader>
            <CardBody className="max-h-[420px] overflow-y-auto">
              <ol className="relative space-y-4 border-l-2 border-slate-100 pl-4">
                {history.map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-400" />
                    <p className="text-sm font-medium text-slate-700">{h.description}</p>
                    <p className="text-[11px] text-slate-400">
                      {h.byName} · {timeAgo(h.at)}
                    </p>
                  </li>
                ))}
                {history.length === 0 && <p className="text-sm text-slate-400">No activity recorded.</p>}
              </ol>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Complete confirmation */}
      <ConfirmDialog
        open={completeOpen}
        title="Mark as completed"
        message={`Are you sure you want to mark this task as completed? The completion time, date and your name will be saved.`}
        confirmLabel="Yes, mark completed"
        danger={false}
        loading={completeLoading}
        onConfirm={handleComplete}
        onCancel={() => setCompleteOpen(false)}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteOpen}
        title="Delete task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <TaskFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        employees={employees}
        task={task}
        submitting={editing}
        onSubmit={handleEditSubmit}
      />
    </div>
  )
}
