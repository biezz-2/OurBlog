// Theme helper functions for fetching and loading themes
export interface ThemeConfig {
  name: string
  slug: string
  version: string
  description?: string
  author?: string
  colors?: {
    primary: string
    secondary: string
    background: string
    text: string
  }
  fonts?: {
    heading: string
    body: string
  }
  layout?: {
    maxWidth: string
    sidebarPosition?: 'left' | 'right' | 'none'
  }
  widgetAreas?: string[]
}

export interface Theme {
  id: number
  name: string
  slug: string
  version: string
  is_active: boolean
  config: ThemeConfig
  custom_css?: string
}

/**
 * Fetch active theme for a domain from Laravel API
 */
export async function getActiveTheme(orgId: string): Promise<Theme | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
    const response = await fetch(`${apiUrl}/site?domain=${orgId}`)
    
    if (!response.ok) {
      return null
    }
    
    const siteConfig = await response.json()
    
    if (!siteConfig.active_theme_id) {
      // Return default theme
      return {
        id: 1,
        name: 'Minimal',
        slug: 'minimal',
        version: '1.0.0',
        is_active: true,
        config: await import(`@/themes/Minimal/config.json`).then(m => m.default)
      }
    }
    
    // Fetch theme details
    const themeResponse = await fetch(`${apiUrl}/v1/themes/${siteConfig.active_theme_id}`)
    if (themeResponse.ok) {
      return await themeResponse.json()
    }
    
    return null
  } catch (error) {
    console.error('Error fetching active theme:', error)
    return null
  }
}

/**
 * Dynamically import theme components
 */
export async function loadThemeComponent(themeSlug: string, component: 'layout' | 'page' | 'post') {
  try {
    // Capitalize first letter for proper casing
    const themeName = themeSlug.charAt(0).toUpperCase() + themeSlug.slice(1)
    
    switch (component) {
      case 'layout':
        return await import(`@/themes/${themeName}/layout`)
      case 'page':
        return await import(`@/themes/${themeName}/page`)
      case 'post':
        return await import(`@/themes/${themeName}/post`)
      default:
        throw new Error(`Unknown component: ${component}`)
    }
  } catch (error) {
    console.error(`Error loading theme component ${component} for ${themeSlug}:`, error)
    // Fallback to Minimal theme
    return await import(`@/themes/Minimal/${component}`)
  }
}

/**
 * Get theme stylesheet path
 */
export function getThemeStylesheet(themeSlug: string): string {
  const themeName = themeSlug.charAt(0).toUpperCase() + themeSlug.slice(1)
  return `/themes/${themeName}/styles.css`
}
