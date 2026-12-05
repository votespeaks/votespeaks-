import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import { RequireAuth, RequireAdmin } from './components/Guards'
import Home from './pages/Home'
import Explore from './pages/Explore'
import PollPage from './pages/PollPage'
import { SignIn, SignUp, ForgotPassword, ResetPassword } from './pages/Auth'
import { Contact, Pricing, Help, Privacy, Terms, About } from './pages/Static'
import DashboardLayout from './pages/dashboard/DashboardLayout'
import Overview from './pages/dashboard/Overview'
import CreatePoll from './pages/dashboard/CreatePoll'
import MyPolls from './pages/dashboard/MyPolls'
import PollManage from './pages/dashboard/PollManage'
import Subscription from './pages/dashboard/Subscription'
import Settings from './pages/dashboard/Settings'
import MyElections from './pages/dashboard/MyElections'
import CreateElection from './pages/dashboard/CreateElection'
import ElectionManage from './pages/dashboard/ElectionManage'
import ElectionPage from './pages/ElectionPage'
import SurveyPage from './pages/SurveyPage'
import MySurveys from './pages/dashboard/MySurveys'
import CreateSurvey from './pages/dashboard/CreateSurvey'
import SurveyManage from './pages/dashboard/SurveyManage'
import Organisations from './pages/dashboard/Organisations'
import OrgManage from './pages/dashboard/OrgManage'
import Notifications from './pages/dashboard/Notifications'
import AdminLayout from './pages/admin/AdminLayout'
import AdminOverview from './pages/admin/AdminOverview'
import AdminUsers from './pages/admin/AdminUsers'
import AdminOrgs from './pages/admin/AdminOrgs'
import AdminPolls from './pages/admin/AdminPolls'
import AdminBilling from './pages/admin/AdminBilling'
import AdminSystem from './pages/admin/AdminSystem'

const NotFound = () => <div className="container-x py-24 text-center"><h1 className="text-3xl">Page not found</h1><Link to="/" className="btn-primary mt-6">Go home</Link></div>
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="poll/:slug" element={<PollPage />} />
        <Route path="election/:slug" element={<ElectionPage />} />
        <Route path="survey/:slug" element={<SurveyPage />} />
        <Route path="signin" element={<SignIn />} />
        <Route path="signup" element={<SignUp />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="help" element={<Help />} />
        <Route path="about" element={<About />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
        <Route index element={<Overview />} />
        <Route path="create" element={<CreatePoll />} />
        <Route path="polls" element={<MyPolls />} />
        <Route path="polls/:id" element={<PollManage />} />
        <Route path="elections" element={<MyElections />} />
        <Route path="elections/new" element={<CreateElection />} />
        <Route path="elections/:id" element={<ElectionManage />} />
        <Route path="organisations" element={<Organisations />} />
        <Route path="organisations/:id" element={<OrgManage />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="surveys" element={<MySurveys />} />
        <Route path="surveys/new" element={<CreateSurvey />} />
        <Route path="surveys/:id" element={<SurveyManage />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="admin" element={<RequireAuth><RequireAdmin><AdminLayout /></RequireAdmin></RequireAuth>}>
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="orgs" element={<AdminOrgs />} />
        <Route path="polls" element={<AdminPolls />} />
        <Route path="billing" element={<AdminBilling />} />
        <Route path="system" element={<AdminSystem />} />
      </Route>
    </Routes>
  )
}
