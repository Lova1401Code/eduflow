import { useMemo, useState } from 'react'
import { PAGE_SIZE } from '@/utils/constants'

export function usePagination(items = [], pageSize = PAGE_SIZE) {
  const [page, setPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))

  const currentPage = Math.min(page, totalPages)

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [items, currentPage, pageSize])

  return {
    page: currentPage,
    setPage,
    totalPages,
    paginatedItems,
    total: items.length,
    pageSize,
  }
}
