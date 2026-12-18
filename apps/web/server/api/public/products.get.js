import { getProducts } from '../../utils/content.js'

export default defineEventHandler(async event => {
  const query = getQuery(event)
  const page = Math.max(1, Math.min(1000, Number.parseInt(query.page, 10) || 1))
  const pageSize = Math.max(1, Math.min(50, Number.parseInt(query.pageSize, 10) || 24))
  return getProducts({ page, pageSize })
})
