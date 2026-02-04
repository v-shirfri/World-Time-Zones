import { NavLink, Route, Routes } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './App.css'
import AboutPage from './pages/AboutPage'
import CityPage from './pages/CityPage'
import HomePage from './pages/HomePage'

const App = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('theme')
    return stored === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    document.body.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">World Time Zones</div>
        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <button
          type="button"
          className="ghost-button"
          onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        >
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/city/:cityId" element={<CityPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <section className="page">
                <div className="status">Page not found.</div>
              </section>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App
