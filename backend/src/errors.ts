import type { PostgrestError } from '@supabase/supabase-js'
import { HttpError } from './validation.js'

export function mapSupabaseError(error: PostgrestError): HttpError {
    // нарушение внешнего ключа: несуществующий тег
    if (error.code === '23503') {
        return new HttpError(400, 'VALIDATION_ERROR', 'Связанная запись не найдена',
            { tag: 'Такого тега нет' })
    }
    // CHECK, NOT NULL, неверный формат значения
    if (['23514', '23502', '22P02', '22007'].includes(error.code)) {
        return new HttpError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку')
    }
    // уникальность
    if (error.code === '23505') {
        return new HttpError(409, 'CONFLICT', 'Такая запись уже существует')
    }
    // RLS отклонила запись
    if (error.code === '42501') {
        return new HttpError(403, 'FORBIDDEN', 'Нет доступа')
    }
    console.error('Supabase error:', error.code, error.message)
    return new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
}