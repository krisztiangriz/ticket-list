import 'dotenv/config'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const PORT = process.env.PORT || 3000
const jiraInstance = process.env.JIRA_INSTANCE || ''
const jiraToken = process.env.JIRA_TOKEN || ''

const target = jiraInstance.startsWith('http') ? jiraInstance : `https://${jiraInstance}`

app.use(
  '/api/jira',
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: { '^/api/jira': '' },
    on: {
      proxyReq: (proxyReq) => {
        proxyReq.setHeader('Authorization', `Bearer ${jiraToken}`)
      },
    },
  })
)

app.use(express.static(path.join(__dirname, 'dist')))

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
