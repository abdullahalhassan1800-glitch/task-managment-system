import { insertRow, selectRows, subscribeRows, updateRows } from '../supabase/db'
import { commentFromRow, type CommentRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { TaskComment } from '../types'
import { nowISO, uid } from '../lib/utils'

export interface AddCommentInput {
  taskId: string
  userId: string
  userName: string
  userPhoto?: string
  text: string
}

async function countFor(taskId: string): Promise<number> {
  const rows = await selectRows<CommentRow>('task_comments', { where: [{ column: 'task_id', value: taskId }] })
  return rows.length
}

export async function addComment(input: AddCommentInput): Promise<TaskComment> {
  const comment: TaskComment = {
    id: uid(),
    taskId: input.taskId,
    userId: input.userId,
    userName: input.userName,
    userPhoto: input.userPhoto,
    text: input.text,
    createdAt: nowISO(),
  }
  await insertRow('task_comments', {
    id: comment.id,
    task_id: comment.taskId,
    user_id: comment.userId,
    user_name: comment.userName,
    user_photo: comment.userPhoto,
    text: comment.text,
    created_at: comment.createdAt,
  })
  const count = await countFor(input.taskId)
  await updateRows('tasks', { comment_count: count, updated_at: nowISO() }, [{ column: 'id', value: input.taskId }])
  return comment
}

export function subscribeComments(taskId: string, onData: (comments: TaskComment[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<CommentRow>('task_comments', (rows) => onData(rows.map(commentFromRow)), {
    orderBy: 'created_at',
    ascending: true,
    where: [{ column: 'task_id', value: taskId }],
  })
}
