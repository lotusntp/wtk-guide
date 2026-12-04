import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, Menu, Moon, Sun, X } from 'lucide-react'
import { navItems } from './nav'


function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('wtk-theme', dark ? 'dark' : 'light')
    } catch {
      /* ignore */
    }
  }, [dark])
  return [dark, setDark] as const
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useTheme()
  const loc = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  const link = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-[15px] transition ${isActive ? 'bg-blood-500 text-paper-50' : 'hover:bg-gold-500/15'}`

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-40 border-b border-gold-500/30 bg-paper-50/90 backdrop-blur dark:bg-ink-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-serif text-lg font-bold text-gold-600 dark:text-gold-300">
            <BookOpen className="text-blood-500" aria-hidden /> ยุทธพิชัยสามก๊ก <span className="hidden text-sm font-normal muted sm:inline">คู่มือมือใหม่</span>
          </NavLink>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)} className="btn-ghost px-3 py-2" aria-label={dark ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => setOpen(!open)} className="btn-ghost px-3 py-2 lg:hidden" aria-label="เปิดเมนู" aria-expanded={open}>
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-7xl flex-wrap gap-1 px-4 pb-2 lg:flex" aria-label="เมนูหลัก">
          {navItems.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={link}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        {open && (
          <nav className="border-t border-gold-500/20 px-4 py-2 lg:hidden" aria-label="เมนูหลัก (มือถือ)">
            {navItems.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={link} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 md:py-10">
        <Outlet />
      </main>
      <footer className="no-print border-t border-gold-500/20 py-8 text-center text-sm muted">
        <p>คู่มือจัดทำโดยแฟนเกม ไม่ใช่เอกสารทางการ · WTK ยุทธพิชัยสามก๊ก ลิขสิทธิ์ Yoka Games / แปลและจัดจำหน่ายโดยลานละเล่น</p>
        <p className="mt-1">
          <NavLink to="/sources" className="underline hover:text-gold-500">แหล่งอ้างอิงและสถานะการตรวจสอบ</NavLink>
        </p>
      </footer>
    </div>
  )
}
