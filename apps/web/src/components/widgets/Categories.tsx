interface CategoriesProps {
  config?: {
    showCount?: boolean
    hierarchy?: boolean
  }
}

export default function Categories({ config }: CategoriesProps) {
  const showCount = config?.showCount !== false

  // TODO: Fetch actual categories from API
  const categories = [
    { id: 1, name: 'Technology', count: 10 },
    { id: 2, name: 'Design', count: 5 },
    { id: 3, name: 'Business', count: 8 },
  ]

  return (
    <div className="widget widget-categories">
      <h3 className="widget-title">Categories</h3>
      <ul className="category-list">
        {categories.map(category => (
          <li key={category.id}>
            <a href={`/category/${category.name.toLowerCase()}`}>
              {category.name}
              {showCount && <span className="count">({category.count})</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
