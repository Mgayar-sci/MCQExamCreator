import { NavLink } from 'react-router-dom'

type EmptyStateProps = {
  title: string
  message: string
  actionLabel?: string
  actionTo?: string
}

export function EmptyState({ title, message, actionLabel, actionTo = '/import-edit' }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p className="page-note">{message}</p>
      {actionLabel && (
        <NavLink className="nav-link" to={actionTo}>
          {actionLabel}
        </NavLink>
      )}
    </div>
  )
}
