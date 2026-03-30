import { useState } from 'react'
import axios from 'axios'

const API = process.env.REACT_APP_API_URL

export const BulletinForm = ({ names, onPost }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [visibleUntil, setVisibleUntil] = useState('')
  const [files, setFiles] = useState([])
  const [postedBy, setPostedBy] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description)
    formData.append('visibleUntil', visibleUntil)
    formData.append('postedBy', postedBy)
    for (const file of files) {
      formData.append('files', file)
    }
    await axios.post(`${API}/api/bulletins`, formData)
    await onPost()
    setTitle('')
    setDescription('')
    setVisibleUntil('')
    setFiles([])
    setPostedBy('')
  }

  const handleFileDelete = (index) => {
    const updated = [...files]
    updated.splice(index, 1)
    setFiles(updated)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex-col gap-sm"
      style={{ marginBottom: '30px' }}
    >
      <h3>📢 新しい掲示を投稿</h3>

      <input
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="タイトル"
        required
        style={{ width: '30%' }}
      />

      <textarea
        name="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="内容"
        rows={3}
        required
        style={{ width: '30%' }}
      />

      <div className="flex-col" style={{ gap: '4px' }}>
        <label htmlFor="visibleUntil"><strong>📅 掲載期限（日付）</strong></label>
        <input
          type="date"
          id="visibleUntil"
          name="visibleUntil"
          value={visibleUntil}
          onChange={(e) => setVisibleUntil(e.target.value)}
          required
          style={{ width: 'fit-content' }}
        />
      </div>


      {files.length > 0 && (
        <div className="flex-col" style={{ gap: '5px', width: '30%' }}>
          {files.map((f, i) => (
            <div
              key={i}
              className="flex-row items-center justify-between"
              style={{
                backgroundColor: 'var(--color-bg-base)',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <span>📎 {f.name}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleFileDelete(i)}
              >
                ❌
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex-col" style={{ gap: '4px' }}>
        <label htmlFor="file"><strong>📎 添付ファイル</strong></label>
        <input
          type="file"
          id="file"
          name="files"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files))}
          style={{ width: '30%' }}
        />
      </div>

      <div>
        <label><strong>👤 投稿者</strong></label>
        <div className="flex-row" style={{ flexWrap: 'wrap', gap: '8px', marginTop: '4px', marginBottom: '8px' }}>
          {names.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => setPostedBy(name)}
              className={postedBy === name ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <button
        className="btn"
        type="submit"
        disabled={!postedBy}
        style={{ width: 'fit-content', alignSelf: 'start' }}
      >
        登録する
      </button>
    </form>
  )
}
