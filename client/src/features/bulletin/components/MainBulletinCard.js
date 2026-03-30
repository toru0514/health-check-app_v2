import { useNavigate } from 'react-router-dom';

export const MainBulletinCard = ({ bulletin, userName, onMarkAsRead }) => {
  const navigate = useNavigate();
  const MAX_LENGTH = 200;

  const urlRegex = /(https?:\/\/[^\s]+)/g;

  const buildPreviewParts = (text, maxLength) => {
    const parts = text.split(urlRegex);
    const preview = [];
    let length = 0;
    let truncated = false;

    for (const part of parts) {
      const isUrl = /^https?:\/\//.test(part);
      if (length >= maxLength) {
        truncated = true;
        break;
      }

      if (isUrl) {
        preview.push(part);
        length += part.length;
        continue;
      }

      const remaining = maxLength - length;
      if (part.length <= remaining) {
        preview.push(part);
        length += part.length;
      } else {
        preview.push(part.slice(0, remaining));
        length += remaining;
        truncated = true;
        break;
      }
    }

    if (!truncated && length < text.length) truncated = true;
    if (truncated) preview.push('…');
    return preview;
  };

  const previewParts = buildPreviewParts(bulletin.description, MAX_LENGTH);
  const isLong = previewParts.join('') !== bulletin.description;

  const handleClick = () => {
    onMarkAsRead(bulletin._id, userName, true);
  };

  const handleDetailClick = () => {
    navigate(`/bulletin?name=${encodeURIComponent(userName)}`);
  };

  const shortenUrl = (url) => {
    try {
      const { hostname } = new URL(url);
      return `${hostname}/...`;
    } catch {
      return url;
    }
  };

  const linkify = (parts) => {
    return parts.map((part, i) =>
      /^https?:\/\//.test(part) ? (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--color-primary)', wordBreak: 'break-word' }}
        >
          {shortenUrl(part)}
        </a>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        padding: 12,
        marginBottom: 16,
        backgroundColor: 'var(--color-bg-surface)',
        borderRadius: 'var(--radius-md)',
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
        color: 'var(--color-text-primary)',
      }}
    >
      <h4 style={{ marginBottom: 8 }}>{bulletin.title}</h4>

      <p style={{ whiteSpace: 'pre-wrap', marginBottom: 8 }}>
        {linkify(previewParts)}
      </p>

      {isLong && (
        <button
          className="btn btn-ghost btn-sm"
          onClick={handleDetailClick}
          style={{ marginBottom: 8, alignSelf: 'flex-start' }}
        >
          📄 詳細表示
        </button>
      )}

      {bulletin.files?.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <strong>添付ファイル:</strong>
          <ul style={{ paddingLeft: 20 }}>
            {bulletin.files.map((f, i) => (
              <li key={i}>
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  {f.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button className="btn btn-sm" onClick={handleClick} style={{ marginTop: 'auto' }}>
        👀見た
      </button>
    </div>
  );
};
