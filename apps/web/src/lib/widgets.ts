// Widget rendering utilities
export interface WidgetConfig {
  id: number
  organization_id: string
  type: string
  area: string
  order: number
  config?: Record<string, any>
  visibility?: {
    showOn?: string[] // ['home', 'post', 'page', 'archive']
    hideOn?: string[]
  }
}

/**
 * Fetch widgets for a specific organization and area
 */
export async function getWidgets(orgId: string, area?: string): Promise<WidgetConfig[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
    const response = await fetch(`${apiUrl}/v1/widgets?organization_id=${orgId}`)
    
    if (!response.ok) {
      return []
    }
    
    let widgets: WidgetConfig[] = await response.json()
    
    // Filter by area if provided
    if (area) {
      widgets = widgets.filter(w => w.area === area)
    }
    
    // Sort by order
    return widgets.sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error('Error fetching widgets:', error)
    return []
  }
}

/**
 * Check if widget should be visible on current page
 */
export function isWidgetVisible(widget: WidgetConfig, pageType: string): boolean {
  if (!widget.visibility) {
    return true
  }
  
  const { showOn, hideOn } = widget.visibility
  
  if (hideOn && hideOn.includes(pageType)) {
    return false
  }
  
  if (showOn && showOn.length > 0 && !showOn.includes(pageType)) {
    return false
  }
  
  return true
}
