import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import Setup from './pages/Setup'
import Roles from './pages/Roles'
import Turn from './pages/Turn'
import Cards from './pages/Cards'
import Generals from './pages/Generals'
import Beginner from './pages/Beginner'
import Scenarios from './pages/Scenarios'
import Faq from './pages/Faq'
import Quick from './pages/Quick'
import Sources from './pages/Sources'
import NotFound from './pages/NotFound'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="setup" element={<Setup />} />
          <Route path="roles" element={<Roles />} />
          <Route path="turn" element={<Turn />} />
          <Route path="cards" element={<Cards />} />
          <Route path="generals" element={<Generals />} />
          <Route path="beginner" element={<Beginner />} />
          <Route path="scenarios" element={<Scenarios />} />
          <Route path="faq" element={<Faq />} />
          <Route path="quick" element={<Quick />} />
          <Route path="sources" element={<Sources />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)
