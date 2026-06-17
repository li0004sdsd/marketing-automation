import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './components/PrivateRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Campaigns from './pages/Campaigns'
import CampaignDetail from './pages/CampaignDetail'
import Workflows from './pages/Workflows'
import WorkflowBuilder from './pages/WorkflowBuilder'

function Layout({ children }) {
  return (
    <div>
      <Navbar />
      <main style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <PrivateRoute>
          <Layout><Dashboard /></Layout>
        </PrivateRoute>
      } />
      <Route path="/campaigns" element={
        <PrivateRoute>
          <Layout><Campaigns /></Layout>
        </PrivateRoute>
      } />
      <Route path="/campaigns/:id" element={
        <PrivateRoute>
          <Layout><CampaignDetail /></Layout>
        </PrivateRoute>
      } />
      <Route path="/workflows" element={
        <PrivateRoute>
          <Layout><Workflows /></Layout>
        </PrivateRoute>
      } />
      <Route path="/workflows/:id/builder" element={
        <PrivateRoute>
          <Layout><WorkflowBuilder /></Layout>
        </PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
