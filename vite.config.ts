import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const jiraInstance = env.JIRA_INSTANCE || 'http://localhost'
  const jiraToken = env.JIRA_TOKEN || ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/jira': {
          target: jiraInstance.startsWith('http') ? jiraInstance : `https://${jiraInstance}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/jira/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('Authorization', `Bearer ${jiraToken}`)
            })
          },
        },
      },
    },
  }
})
