import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API = process.env.REACT_APP_API_URL

export const NameList = () => {
  const [newName, setNewName] = useState('')
  const [names, setNames] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [dragIndex, setDragIndex] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const dragNode = useRef(null)
  const navigate = useNavigate()

  const fetchNames = async () => {
    const res = await axios.get(`${API}/api/names`)
    setNames(res.data)
    setSelectedIds([])
  }

  useEffect(() => {
    fetchNames()
  }, [])

  const handleAdd = async () => {
    if (!newName.trim()) return
    await axios.post(`${API}/api/names`, { name: newName })
    setNewName('')
    fetchNames()
  }

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return
    await Promise.all(selectedIds.map((id) => axios.delete(`${API}/api/names/${id}`)))
    fetchNames()
  }

  const toggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    )
  }

  const handleDragStart = (e, index) => {
    setDragIndex(index)
    dragNode.current = e.target.closest('li')
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e, index) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (index !== dragOverIndex) {
      setDragOverIndex(index)
    }
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    if (dragIndex === null || dragOverIndex === null || dragIndex === dragOverIndex) {
      setDragIndex(null)
      setDragOverIndex(null)
      return
    }

    const reordered = [...names]
    const [moved] = reordered.splice(dragIndex, 1)
    reordered.splice(dragOverIndex, 0, moved)

    setNames(reordered)
    setDragIndex(null)
    setDragOverIndex(null)

    const orderedIds = reordered.map((n) => n._id)
    await axios.put(`${API}/api/names/reorder`, { orderedIds })
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setDragOverIndex(null)
  }

  const handleBack = () => {
    navigate(-1)
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', fontSize: '20px' }}>
      <button className="back-btn" onClick={handleBack}>← 戻る</button>
      <h2>👤 メンバーリスト管理</h2>

      <input
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        placeholder="氏名を入力"
        style={{
          fontSize: '18px',
          padding: '8px 12px',
          width: '250px',
          marginRight: '10px',
          borderRadius: '6px',
          border: '1px solid #ccc',
        }}
      />
      <button className="btn" onClick={handleAdd}>追加</button>

      <ul style={{ marginTop: '20px', paddingLeft: '20px', listStyle: 'none' }}>
        {names.map((n, index) => (
          <li
            key={n._id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '8px',
              gap: '10px',
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: dragOverIndex === index ? 'var(--color-bg-muted, #e8f0fe)' : 'transparent',
              border: dragIndex === index ? '2px dashed var(--color-primary, #4a90d9)' : '2px solid transparent',
              opacity: dragIndex === index ? 0.5 : 1,
              cursor: 'grab',
              transition: 'background-color 0.15s',
            }}
          >
            <span style={{ cursor: 'grab', fontSize: '20px', userSelect: 'none' }}>☰</span>
            <input
              type="checkbox"
              checked={selectedIds.includes(n._id)}
              onChange={() => toggleSelection(n._id)}
              onClick={(e) => e.stopPropagation()}
              style={{ width: '24px', height: '24px' }}
            />
            <span style={{ userSelect: 'none' }}>{n.name}</span>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: '20px' }}>
        <button
          className="btn"
          onClick={handleDeleteSelected}
          disabled={selectedIds.length === 0}
          style={{
            opacity: selectedIds.length === 0 ? 0.5 : 1,
            cursor: selectedIds.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          削除
        </button>
      </div>
    </div>
  )
}
