import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useExamDataContext } from '@/hooks/useExamDataContext'

type AppLayoutProps = {
  children: ReactNode
}

const links = [
  { to: '/import-edit', label: 'Import/Edit' },
  { to: '/practice', label: 'Practice' },
  { to: '/exam-builder', label: 'Exam Builder' },
  { to: '/export', label: 'Export' },
]

export function AppLayout({ children }: AppLayoutProps) {
  const { totalRows, sections } = useExamDataContext()

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>MCQ Exam Creator</h1>
        <p>Migration shell: Vite + React + TypeScript with route boundaries.</p>
        <p className="app-meta">
          Dataset: <strong>{totalRows}</strong> questions | Sections: <strong>{sections.length}</strong>
        </p>
      </header>
      <nav className="app-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <main className="app-main">{children}</main>
    </div>
  )
}
