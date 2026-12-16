import process from 'node:process'

/**
 * Normalise a deployment base path to the `/subpath/` form VitePress expects.
 */
const normaliseBase = (value?: string) => {
  const raw = value?.trim()
  if (!raw) return undefined
  const trimmed = raw.replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}/` : '/'
}

/**
 * Resolve the site base path.
 *
 * Resolution order: explicit BASE_PATH (e.g. from actions/configure-pages),
 * then the GitHub repository name when building on GitHub Actions (project
 * Pages sites live at /<repo>/, while <user>.github.io stays at /), then /.
 */
export const resolveBaseUrl = (env: NodeJS.ProcessEnv = process.env) => {
  const explicit = normaliseBase(env.BASE_PATH)
  if (explicit) return explicit

  if (env.GITHUB_ACTIONS) {
    const repo = env.GITHUB_REPOSITORY?.split('/')[1]
    if (repo && !repo.toLowerCase().endsWith('.github.io')) {
      return `/${repo}/`
    }
    return '/'
  }

  return '/'
}

export const baseUrl = resolveBaseUrl()
