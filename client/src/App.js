import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { MainPage } from './features/dashboard/pages/MainPage'
import { ListPage } from './features/health/pages/ListPage'
import { NameList } from './features/members/pages/NameList'
import { SelectUserPage } from './features/members/pages/SelectUserPage'
import { AdminPage } from './features/health/pages/AdminPage'
import { TodayRecordPage } from './features/health/pages/TodayRecordPage'
import { TaskPage } from './features/tasks/pages/TaskPage'
import { LinkBuilderPage } from './features/links/pages/LinkBuilderPage'
import { Layout } from './layout/Layout'
import { TodoPersonalPage } from './features/todo/pages/TodoPersonalPage'
import { ShelfPage } from './features/shelf/pages/ShelfPage'
import BulletinPage from './features/bulletin/pages/BulletinPage'
import './styles/button.css'
import './styles/form.css'

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<MainPage />} />
            <Route path="/select" element={<SelectUserPage />} />
            <Route path="/list" element={<ListPage />} />
            <Route path="/names" element={<NameList />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/today" element={<TodayRecordPage />} />
            <Route path="/tasks" element={<TaskPage />} />
            <Route path="/link-builder" element={<LinkBuilderPage />} />
            <Route path="/bulletin" element={<BulletinPage />} />
            <Route path="/todo" element={<TodoPersonalPage />} />
            <Route path="/shelf" element={<ShelfPage />} />
          </Route>
        </Routes>
      </Router>
    </ToastProvider>
  )
}

export default App
