import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { RequireAdmin } from '@/components/admin/RequireAdmin'
import { PublicRoute } from '@/components/admin/PublicRoute'
import { Home } from '@/pages/Home'
import { About } from '@/pages/about/About'
import { OurWork } from '@/pages/work/OurWork'
import { ProgramDetail } from '@/pages/work/ProgramDetail'
import { Gallery } from '@/pages/work/Gallery'
import { Donate } from '@/pages/involved/Donate'
import { Partner } from '@/pages/involved/Partner'
import { Blog } from '@/pages/blog/Blog'
import { BlogPost } from '@/pages/blog/BlogPost'
import { Events } from '@/pages/events/Events'
import { EventDetail } from '@/pages/events/EventDetail'
import { Contact } from '@/pages/Contact'
import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { NotFound } from '@/pages/NotFound'
import { LoginRedirect } from '@/components/admin/LoginRedirect'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about/:slug" element={<About />} />
        <Route path="/our-work" element={<OurWork />} />
        <Route path="/our-work/:slug" element={<ProgramDetail />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/get-involved/donate" element={<Donate />} />
        <Route path="/get-involved/partner" element={<Partner />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<EventDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/login" element={
          <PublicRoute>
            <LoginRedirect />
          </PublicRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin" element={
        <RequireAdmin>
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        </RequireAdmin>
      } />
      <Route path="/admin/dashboard" element={
        <RequireAdmin>
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        </RequireAdmin>
      } />
    </Routes>
  )
}
