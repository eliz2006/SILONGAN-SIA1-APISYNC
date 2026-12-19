
import { Hono } from 'hono'
import { cors } from 'hono/cors'

export type Env = {
  DB: D1Database
  EVENT_MEDIA: R2Bucket
  APP_ENV: string
  R2_PUBLIC_BASE_URL: string
  JWT_SECRET: string
}

const app = new Hono<{ Bindings: Env }>()

// Enable CORS
app.use('/*', cors())

// Hello Holo - Plain Text
app.get('/hello', (c) => {
  return c.text('Hello Holo!')
})

// Health Check
app.get('/health', async (c) => {
  try {
    const categories = await c.env.DB
      .prepare('SELECT COUNT(*) AS count FROM categories')
      .first<{ count: number }>()

    const events = await c.env.DB
      .prepare('SELECT COUNT(*) AS count FROM events')
      .first<{ count: number }>()

    const bucketCheck = await c.env.EVENT_MEDIA.list({ limit: 1 })

    return c.json({
      status: 'ok',
      environment: c.env.APP_ENV,
      d1_categories: categories?.count ?? 0,
      d1_events: events?.count ?? 0,
      r2_ready: Array.isArray(bucketCheck.objects),
      jwt_secret_loaded: Boolean(c.env.JWT_SECRET),
    })
  } catch (error) {
    console.error('Health check failed:', error)

    return c.json(
      {
        status: 'error',
        message: 'Service health check failed',
      },
      500
    )
  }
})

// Get All Categories
app.get('/categories', async (c) => {
  try {
    const { results } = await c.env.DB
      .prepare(
        `SELECT id, name, slug, description
         FROM categories
         ORDER BY id ASC`
      )
      .all()

    return c.json(results)
  } catch (error) {
    console.error('Failed to fetch categories:', error)

    return c.json(
      { error: 'Failed to retrieve categories' },
      500
    )
  }
})

// Get All Events with Optional Filters
app.get('/events', async (c) => {
  try {
    const categorySlug = c.req.query('category')
    const province = c.req.query('province')

    let query = `
      SELECT
        e.*,
        c.name AS category_name,
        c.slug AS category_slug
      FROM events e
      JOIN categories c ON e.category_id = c.id
      WHERE 1 = 1
    `

    const params: (string | number)[] = []

    // Filter by category
    if (categorySlug) {
      query += ' AND c.slug = ?'
      params.push(categorySlug)
    }

    if (province) {
      query += ' AND e.province = ?'
      params.push(province)
    }

    query += ' ORDER BY e.start_date ASC, e.start_time ASC'

    const { results } = await c.env.DB
      .prepare(query)
      .bind(...params)
      .all()

    return c.json(results)
  } catch (error) {
    console.error('Failed to fetch events:', error)

    return c.json(
      { error: 'Failed to retrieve events' },
      500
    )
  }
})

export default app
// Default Route - Hello Holo
app.get('/', (c) => {
  return c.text('Hello Silongan!')
})