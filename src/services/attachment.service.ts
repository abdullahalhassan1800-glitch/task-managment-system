import { insertRow, selectRows, subscribeRows, updateRows, deleteRows } from '../supabase/db'
import { attachmentFromRow, type AttachmentRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { TaskAttachment } from '../types'
import { nowISO, uid } from '../lib/utils'

const BUCKET = 'attachments'

export interface UploadInput {
  taskId: string
  file: File
  uploadedBy: string
  uploadedByName: string
}

function storagePath(taskId: string, id: string, name: string): string {
  return `tasks/${taskId}/attachments/${id}_${name}`
}

async function countFor(taskId: string): Promise<number> {
  const rows = await selectRows<AttachmentRow>('task_attachments', { where: [{ column: 'task_id', value: taskId }] })
  return rows.length
}

export async function uploadAttachment(input: UploadInput): Promise<TaskAttachment> {
  if (!supabase) throw new Error('Supabase is not configured')
  const id = uid()
  const path = storagePath(input.taskId, id, input.file.name)

  const { error: upError } = await supabase.storage.from(BUCKET).upload(path, input.file)
  if (upError) throw new Error(upError.message)

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)

  const attachment: TaskAttachment = {
    id,
    taskId: input.taskId,
    name: input.file.name,
    url: pub.publicUrl,
    type: input.file.type || 'application/octet-stream',
    size: input.file.size,
    uploadedBy: input.uploadedBy,
    uploadedByName: input.uploadedByName,
    uploadedAt: nowISO(),
  }
  await insertRow('task_attachments', {
    id: attachment.id,
    task_id: attachment.taskId,
    name: attachment.name,
    url: attachment.url,
    type: attachment.type,
    size: attachment.size,
    uploaded_by: attachment.uploadedBy,
    uploaded_by_name: attachment.uploadedByName,
    uploaded_at: attachment.uploadedAt,
  })
  const count = await countFor(input.taskId)
  await updateRows('tasks', { attachment_count: count, updated_at: nowISO() }, [{ column: 'id', value: input.taskId }])
  return attachment
}

export function subscribeAttachments(taskId: string, onData: (attachments: TaskAttachment[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<AttachmentRow>('task_attachments', (rows) => onData(rows.map(attachmentFromRow)), {
    orderBy: 'uploaded_at',
    ascending: false,
    where: [{ column: 'task_id', value: taskId }],
  })
}

export async function deleteAttachment(attachment: TaskAttachment): Promise<void> {
  if (!supabase) return
  try {
    const path = storagePath(attachment.taskId, attachment.id, attachment.name)
    await supabase.storage.from(BUCKET).remove([path])
  } catch {
    /* file may already be gone */
  }
  await deleteRows('task_attachments', [{ column: 'id', value: attachment.id }])
  const count = await countFor(attachment.taskId)
  await updateRows('tasks', { attachment_count: count, updated_at: nowISO() }, [{ column: 'id', value: attachment.taskId }])
}
