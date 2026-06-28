import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { NavBar } from './components/NavBar'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { CategoryPage } from './pages/CategoryPage'
import { ComponentDetailPage } from './pages/ComponentDetailPage'
import { WatchlistPage } from './pages/WatchlistPage'

const Dashboard = () => <DashboardPage />
const Category = () => <CategoryPage />
const ComponentDetail = () => <ComponentDetailPage />
const Watchlist = () => <WatchlistPage />

const Layout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-brand-darkest">
    <NavBar />
    {children}
  </div>
)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout><Dashboard /></Layout>} />
          <Route path="/category/:slug" element={<Layout><Category /></Layout>} />
          <Route path="/component/:id" element={<Layout><ComponentDetail /></Layout>} />
          <Route path="/watchlist" element={
            <Layout>
              <ProtectedRoute><Watchlist /></ProtectedRoute>
            </Layout>
          } />
          <Route path="/auth" element={<AuthPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
