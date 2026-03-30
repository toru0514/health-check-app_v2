import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import useQuery from '../../../shared/hooks/useQuery'
import { useFormState } from '../../health/hooks/useFormState'
import { useHealthRecords } from '../../health/hooks/useHealthRecords'
import { useHealthSubmit } from '../../health/hooks/useHealthSubmit'
import { useInitializeHealthForm } from '../../health/hooks/useInitializeHealthForm'
import { HealthForm } from '../../health/components/HealthForm'
import { TodayRecordTable } from '../../health/components/TodayRecordTable'
import { TaskNotification } from '../../tasks/components/TaskNotification'
import { LinkSection } from '../../links/components/LinkSection'
import { MainBulletinCard } from '../../bulletin/components/MainBulletinCard'
import { Spinner } from '../../../components/Spinner'
import './MainPage.css'

const API = process.env.REACT_APP_API_URL

export const MainPage = ({ onOpenNameList }) => {
  const query = useQuery()
  const nameFromQuery = query.get('name') || ''
  const navigate = useNavigate()

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const year = today.getFullYear()
  const month = today.getMonth() + 1

  const form = useFormState(nameFromQuery, todayStr)
  const { records, names, postRecord } = useHealthRecords(year, month, 1)
  const { handleSubmit } = useHealthSubmit(form, postRecord)

  const [bulletins, setBulletins] = useState([])

  useInitializeHealthForm({ form, records, nameFromQuery, todayStr })

  useEffect(() => {
    if (!nameFromQuery && window.location.pathname === '/') {
      navigate('/select')
    }
  }, [nameFromQuery, navigate])

  useEffect(() => {
    const fetchBulletins = async () => {
      const res = await axios.get(`${API}/api/bulletins`)
      const now = new Date()
      const filtered = res.data.filter(
        b => new Date(b.visibleUntil) >= now && !b.checkedBy?.[nameFromQuery],
      )
      setBulletins(filtered)
    }
    if (nameFromQuery) fetchBulletins()
  }, [nameFromQuery])

  const handleMarkAsRead = async (id, name) => {
    await axios.post(`${API}/api/bulletins/${id}/read`, { name, checked: true })
    setBulletins(prev => prev.filter(b => b._id !== id))
  }

  return (
    <div className="main-layout">
      {nameFromQuery ? (
        <>
          <div className="main-content-row">
            <div className="main-content-left">
              <HealthForm
                {...form}
                onSubmit={handleSubmit}
                memberOptions={names}
                records={records}
                nameFromQuery={nameFromQuery}
                todayStr={todayStr}
              />
            </div>

            <div className="main-content-right">
              {bulletins.length > 0 ? (
                <div>
                  <h3>📢 未読の掲示</h3>
                  <div className="bulletin-grid">
                    {bulletins.slice(0, 4).map((b) => (
                      <MainBulletinCard
                        key={b._id}
                        bulletin={b}
                        userName={nameFromQuery}
                        onMarkAsRead={handleMarkAsRead}
                      />
                    ))}
                  </div>
                  {bulletins.length > 4 && (
                    <p className="bulletin-overflow-text">
                      その他 {bulletins.length - 4} 件の未読の掲示があります
                    </p>
                  )}
                </div>
              ) : (
                <div className="empty-state">📢 未読の掲示はありません</div>
              )}
            </div>
          </div>

          <TaskNotification nameFromQuery={nameFromQuery} />

          <hr className="main-divider" />

          <LinkSection nameFromQuery={nameFromQuery} />

          <hr className="main-divider-lg" />

          <TodayRecordTable names={names} records={records} todayStr={todayStr} />

          <button className="btn" onClick={() => navigate('/list')}>📊 一覧表示</button>
        </>
      ) : (
        <Spinner size="page" />
      )
      }
    </div >
  )
}

export default MainPage
