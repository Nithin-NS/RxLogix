import redirects from '../../shared/legacy-redirects.json'
export default defineEventHandler(event => {
  const path = getRequestURL(event).pathname
  const routes: {source:string, target:string}[] = redirects
  const match = routes.find(r => r.source === path)
  if (match) return sendRedirect(event, match.target, 301)
})
