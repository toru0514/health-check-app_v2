export const BulletinCard = ({
  bulletin,
  names,
  onMarkAsRead,
  onEditClick,
  onDeleteClick,
  isEditing,
  editForm,
  onEditChange,
  onEditSubmit,
  onCancelEdit,
}) => {
  const handleToggle = async (name, checked) => {
    try {
      await onMarkAsRead(bulletin._id, name, checked);
    } catch (err) {
      console.error("チェック更新失敗:", err);
    }
  };

  const shortenUrl = (url) => {
    try {
      const { hostname } = new URL(url);
      return `${hostname}/...`;
    } catch {
      return url;
    }
  };

  const descriptionWithLinks = (text) => {
    const parts = text.split(/(https?:\/\/[^\s]+)/g);
    return parts.map((part, i) =>
      part.match(/^https?:\/\//) ? (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--color-primary)", wordBreak: "break-word" }}
        >
          {shortenUrl(part)}
        </a>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };


  if (isEditing) {
    return (
      <form
        onSubmit={onEditSubmit}
        className="flex-col gap-sm"
        style={{
          border: "1px solid var(--color-border-strong)",
          padding: 12,
          borderRadius: 'var(--radius-md)',
          backgroundColor: "var(--color-bg-base)",
          minWidth: 0,
        }}
      >
        <input
          name="title"
          value={editForm.title}
          onChange={onEditChange}
          placeholder="タイトル"
          required
        />
        <textarea
          name="description"
          value={editForm.description}
          onChange={onEditChange}
          placeholder="内容"
          rows={3}
          required
        />
        <input
          type="date"
          name="visibleUntil"
          value={editForm.visibleUntil}
          onChange={onEditChange}
          required
        />
        <input
          name="postedBy"
          value={editForm.postedBy}
          onChange={onEditChange}
          placeholder="投稿者"
          required
        />

        <div className="flex-row gap-sm" style={{ marginTop: "auto" }}>
          <button className="btn" type="submit">
            💾 保存
          </button>
          <button className="btn btn-ghost" type="button" onClick={onCancelEdit}>
            キャンセル
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      style={{
        border: "1px solid var(--color-border)",
        padding: 12,
        borderRadius: 'var(--radius-md)',
        display: "flex",
        flexDirection: "column",
        minHeight: "320px",
        backgroundColor: "var(--color-bg-surface)",
        color: "var(--color-text-primary)",
        minWidth: 0,
        wordBreak: "break-word",
      }}
    >
      <h4>{bulletin.title}</h4>

      <p style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {descriptionWithLinks(bulletin.description)}
      </p>

      {bulletin.files?.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <strong>📎 添付ファイル:</strong>
          <ul style={{ paddingLeft: 20 }}>
            {bulletin.files.map((f, i) => (
              <li key={i}>
                <a
                  href={`${process.env.REACT_APP_API_URL}${f.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ wordBreak: "break-word" }}
                >
                  {f.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ marginTop: 10 }}>
        <strong>投稿者:</strong>{" "}
        <span style={{ wordBreak: "break-word" }}>{bulletin.postedBy}</span>
      </div>

      <div style={{ marginTop: 10 }}>
        <strong>掲示期限:</strong>{" "}
        {new Date(bulletin.visibleUntil).toLocaleDateString()}
      </div>

      <div style={{ marginTop: 10 }}>
        <strong>確認状況:</strong>
        <ul style={{ listStyle: "none", paddingLeft: 0 }}>
          {names.map((name) => (
            <li
              key={name}
              className="flex-row items-center gap-sm"
            >
              <input
                type="checkbox"
                checked={!!bulletin.checkedBy?.[name]}
                onChange={(e) => handleToggle(name, e.target.checked)}
              />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="flex-row justify-between gap-sm"
        style={{ marginTop: "auto" }}
      >
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onEditClick(bulletin)}
        >
          ✏️ 編集
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onDeleteClick(bulletin._id)}
        >
          🗑 削除
        </button>
      </div>
    </div>
  );
};
