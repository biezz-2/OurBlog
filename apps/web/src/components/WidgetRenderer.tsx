import { getWidgets, isWidgetVisible, type WidgetConfig } from '@/lib/widgets'
import RecentPosts from './widgets/RecentPosts'
import Categories from './widgets/Categories'
import Search from './widgets/Search'

interface WidgetRendererProps {
  orgId: string
  area: string
  pageType?: 'home' | 'post' | 'page' | 'archive'
}

const widgetComponents: Record<string, React.ComponentType<any>> = {
  RecentPosts,
  Categories,
  Search,
  // Add more widgets here
}

export default async function WidgetRenderer({ orgId, area, pageType = 'home' }: WidgetRendererProps) {
  const widgets = await getWidgets(orgId, area)
  
  // Filter widgets by visibility
  const visibleWidgets = widgets.filter(widget => isWidgetVisible(widget, pageType))

  if (visibleWidgets.length === 0) {
    return null
  }

  return (
    <div className={`widget-area widget-area-${area}`}>
      {visibleWidgets.map((widget: WidgetConfig) => {
        const WidgetComponent = widgetComponents[widget.type]
        
        if (!WidgetComponent) {
          console.warn(`Widget type "${widget.type}" not found`)
          return null
        }
        
        return (
          <div key={widget.id} className="widget-wrapper">
            <WidgetComponent config={widget.config} />
          </div>
        )
      })}
    </div>
  )
}
