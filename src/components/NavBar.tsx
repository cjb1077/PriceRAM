import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const NavBar = () => {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/?search=${encodeURIComponent(search.trim())}`)
      setSearch('')
      setMenuOpen(false)
    }
  }

  return (
    <nav className="bg-brand-primary text-brand-light border-b border-brand-darkest">
      <div className="px-6 py-3 grid grid-cols-[auto_1fr_auto] items-center gap-4">
        <Link to="/" className="text-lg font-bold tracking-tight hover:text-brand-accent transition-colors whitespace-nowrap">
          PriceRAM
        </Link>

        {/* Search stub — desktop */}
        <form onSubmit={handleSearch} className="hidden sm:flex max-w-md w-full justify-self-center">
          <div className="relative w-full">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-light/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 111 11a6 6 0 0116 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search components..."
              className="w-full bg-brand-darkest border border-brand-darkest/60 rounded-lg pl-9 pr-4 py-1.5 text-sm text-brand-light placeholder-brand-light/30 focus:outline-none focus:border-brand-accent"
            />
          </div>
        </form>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-4 justify-self-end">
          {currentUser ? (
            <>
              <span className="text-sm text-brand-light/60 truncate max-w-[180px]">{currentUser.email}</span>
              <Link to="/watchlist" className="text-sm hover:text-brand-accent transition-colors">
                Watchlist
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm bg-brand-darkest hover:bg-brand-darkest/70 px-3 py-1.5 rounded transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="text-sm bg-brand-accent hover:bg-brand-accent/80 text-brand-darkest font-medium px-3 py-1.5 rounded transition-colors">
              Login / Register
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden text-brand-light/60 hover:text-brand-light p-1"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="sm:hidden border-t border-brand-darkest px-6 py-4 flex flex-col gap-3">
          {/* Mobile search */}
          <form onSubmit={handleSearch}>
            <div className="relative w-full">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-light/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 111 11a6 6 0 0116 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search components..."
                className="w-full bg-brand-darkest border border-brand-darkest/60 rounded-lg pl-9 pr-4 py-2 text-sm text-brand-light placeholder-brand-light/30 focus:outline-none focus:border-brand-accent"
              />
            </div>
          </form>
          {currentUser ? (
            <>
              <span className="text-sm text-brand-light/60 truncate">{currentUser.email}</span>
              <Link
                to="/watchlist"
                onClick={() => setMenuOpen(false)}
                className="text-sm hover:text-brand-accent transition-colors"
              >
                Watchlist
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm bg-brand-darkest hover:bg-brand-darkest/70 px-3 py-2 rounded transition-colors text-left"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              onClick={() => setMenuOpen(false)}
              className="text-sm bg-brand-accent hover:bg-brand-accent/80 text-brand-darkest font-medium px-3 py-2 rounded transition-colors text-center"
            >
              Login / Register
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
