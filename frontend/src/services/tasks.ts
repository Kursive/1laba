import { supabase } from '../lib/supabase'
import type { Task, TaskDraft } from '../types/task'


export type TaskFilters = {
    query: string
    status: 'all' | Task['status']
    tagId: 'all' | string
}

export const emptyTaskFilters: TaskFilters = {
    query: '',
    status: 'all',
    tagId: 'all',
}//7

type TaskRow = {
    id: string
    owner_id: string
    tag_id: string
    title: string
    description: string
    status: Task['status']
    due_date: string
    priority: Task['priority']
    created_at: string
    tags: { id: string; name: string } | null
}//7

const taskColumns =
    ` id, owner_id, tag_id, title, description,
    status, due_date, priority, created_at,
    tags(id, name)
`                //'id, owner_id, tag_id, title, description, status, due_date, priority, created_at'

function fromRow(row: TaskRow): Task {
    if (!row.tags) {
        throw new Error('Для задачи не найден связанный тег.')
    }
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        status: row.status,
        dueDate: row.due_date,
        priority: row.priority,
        tag: row.tag_id,
        tagName: row.tags.name, //7
    }
}

function toWrite(draft: TaskDraft) {
    return {
        tag_id: draft.tag,
        title: draft.title.trim(),
        description: draft.description.trim(),
        status: draft.status,
        due_date: draft.dueDate,
        priority: draft.priority,
    }
}

export async function getTasks(filters: TaskFilters): Promise<Task[]> {
    let request = supabase
        .from('tasks')
        .select(taskColumns)
        .order('created_at', { ascending: false })

    const query = filters.query.trim()
    if (query) request = request.ilike('title', `%${query}%`)
    if (filters.status !== 'all') request = request.eq('status', filters.status)
    if (filters.tagId !== 'all') request = request.eq('tag_id', filters.tagId)

    const { data, error } = await request
        .overrideTypes<TaskRow[], { merge: false }>()
    if (error) throw new Error(`Не удалось загрузить задачи: ${error.message}`)
    return data.map(fromRow)
} //7
export async function getTask(id: string): Promise<Task | null> {
    const { data, error } = await supabase
        .from('tasks')
        .select(taskColumns)
        .eq('id', id)
        .maybeSingle()
        .overrideTypes<TaskRow, { merge: false }>()
    if (error) throw new Error(`Не удалось загрузить задачу: ${error.message}`)
    return data ? fromRow(data) : null
}//7




export async function createTask(draft: TaskDraft): Promise<Task> {
    const { data, error } = await supabase
        .from('tasks')
        .insert(toWrite(draft))
        .select(taskColumns)
        .single()
        .overrideTypes<TaskRow, { merge: false }>()
    if (error) throw new Error(`Не удалось создать задачу: ${error.message}`)
    return fromRow(data)
}

export async function updateTask(id: string, draft: TaskDraft): Promise<void> {
    const { error } = await supabase
        .from('tasks')
        .update(toWrite(draft))
        .eq('id', id)
    if (error) throw new Error(`Не удалось изменить задачу: ${error.message}`)
}

export async function deleteTask(id: string): Promise<void> {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw new Error(`Не удалось удалить задачу: ${error.message}`)
}

