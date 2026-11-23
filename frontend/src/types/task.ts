export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export type Task = {
    id: string
    title: string
    description: string
    status: TaskStatus
    dueDate: string // YYYY-MM-DD
    priority: TaskPriority
    tag: string
    tagName: string //7
}

export type TaskDraft = Omit<Task, 'id' | 'tagName'> //7