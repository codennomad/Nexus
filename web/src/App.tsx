import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './pages/Overview'
import Claude from './pages/Claude'
import GitHub from './pages/GitHub'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/"         element={<Overview />} />
        <Route path="/claude"   element={<Claude />} />
        <Route path="/github"   element={<GitHub />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
