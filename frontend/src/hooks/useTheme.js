import { useEffect, useState } from 'react'

export function useTheme(initialTheme = 'dark') {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('edumind_glass_theme')
    return stored === 'dark' || stored === 'light' ? stored : initialTheme
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('edumind_glass_theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return { theme, setTheme, toggleTheme }
}
