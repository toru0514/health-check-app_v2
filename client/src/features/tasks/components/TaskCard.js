import React, { useState } from 'react';
import { ConfirmDialog } from '../../../components/ConfirmDialog';

const API_URL = process.env.REACT_APP_API_URL;

const shortenUrl = (url) => {
    try {
        const { hostname } = new URL(url);
        return `${hostname}/...`;
    } catch {
        return url;
    }
};

export const TaskCard = ({
    task,
    names,
    today,
    onToggleCheck,
    onEditClick,
    onDeleteClick,
    isEditing,
    editForm,
    onEditChange,
    onEditSubmit,
    onCancelEdit,
    onDeleteFileClick,
    onCompleteClick,
    filterName,
}) => {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const due = new Date(task.dueDate);
    const start = new Date(task.startDate);
    const todayOnly = new Date(today);
    due.setHours(0, 0, 0, 0);
    todayOnly.setHours(0, 0, 0, 0);
    const diff = (due - todayOnly) / (1000 * 60 * 60 * 24);
    const displayNames = filterName ? [filterName] : names;

    return (
        <div
            style={{
                width: "96%",
                border: `1px solid var(--color-border)`,
                padding: 10,
                borderRadius: 'var(--radius-md)',
                minHeight: '320px',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: task.isCompleted ? 'var(--color-bg-muted)' : 'var(--color-bg-surface)',
                wordBreak: "break-word",
                whiteSpace: "pre-wrap",
                color: 'var(--color-text-primary)',
            }}
        >
            {isEditing ? (
                <form
                    onSubmit={onEditSubmit}
                    className="flex-col gap-sm"
                >
                    <input name="title" value={editForm.title} onChange={onEditChange} placeholder="タイトル" />
                    <textarea name="description" value={editForm.description} onChange={onEditChange} rows={3} />
                    <input type="date" name="startDate" value={editForm.startDate} onChange={onEditChange} />
                    <input type="date" name="dueDate" value={editForm.dueDate} onChange={onEditChange} />

                    {task.files && task.files.length > 0 && (
                        <div style={{ marginBottom: 10 }}>
                            <strong>📎 添付ファイル:</strong>
                            <ul style={{ marginLeft: 0, paddingLeft: 20 }}>
                                {task.files.map((file, i) => (
                                    <li key={i} style={{ marginBottom: 4 }}>
                                        <a
                                            href={`${API_URL}${file.filePath}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ color: 'var(--color-primary)' }}
                                        >
                                            {file.fileName}
                                        </a>
                                        <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            style={{ marginLeft: 8 }}
                                            onClick={() => onDeleteFileClick(task._id, file.fileName)}
                                        >
                                            🗑 削除
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <input type="file" name="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" multiple />

                    <div className="flex-row gap-sm" style={{ marginTop: 10 }}>
                        <button className="btn" type="submit">💾 保存</button>
                        <button className="btn btn-ghost" type="button" onClick={onCancelEdit}>キャンセル</button>
                    </div>
                </form>
            ) : (
                <>
                    <h2 style={{ color: 'var(--color-text-primary)' }}>{task.title}</h2>
                    <div style={{ whiteSpace: "pre-wrap" }}>
                        {task.description.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
                            part.match(/^https?:\//) ? (
                                <a key={i} href={part} target="_blank" rel="noreferrer" style={{ color: "var(--color-primary)" }}>
                                    {shortenUrl(part)}
                                </a>
                            ) : (
                                <span key={i}>{part}</span>
                            )
                        )}
                    </div>
                    <div className="flex-col" style={{ gap: 2, fontSize: '0.9rem', marginTop: 6 }}>
                        <div className="flex-row">
                            <span style={{ width: 60, display: 'inline-block' }}>開始日:</span>
                            <span>{start.toLocaleDateString()}</span>
                        </div>
                        <div className="flex-row">
                            <span style={{ width: 60, display: 'inline-block' }}>納期:</span>
                            <span>{due.toLocaleDateString()}</span>
                            {diff <= 0 && (
                                <span className="text-overdue" style={{ marginLeft: 8 }}>⚠️ 期限超過</span>
                            )}
                            {diff > 0 && diff <= 3 && (
                                <span className="text-due-soon" style={{ marginLeft: 8 }}>あと{Math.ceil(diff)}日</span>
                            )}
                        </div>
                    </div>

                    {Array.isArray(task.files) && task.files.length > 0 && (
                        <div style={{ marginBottom: 10 }}>
                            <h4>📎 添付ファイル:</h4>
                            <ul style={{ paddingLeft: 20 }}>
                                {task.files.map((f, i) => (
                                    <li key={i}>
                                        <a
                                            href={`${API_URL}${f.filePath}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {f.fileName || 'ファイルを開く'}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {!task.isCompleted && (
                        <>
                            <h4>チェックリスト：</h4>
                            <ul style={{ listStyleType: 'none', paddingLeft: 0 }}>
                                {displayNames.map(name => {
                                    const checked = task.checkedBy?.[name] || false;
                                    let nameClass = '';
                                    if (!checked) {
                                        if (diff <= 0) nameClass = 'text-overdue';
                                        else if (diff <= 3) nameClass = 'text-due-soon';
                                    }
                                    return (
                                        <li key={name}>
                                            <label className={nameClass} style={{ fontWeight: !checked ? 'bold' : 'normal' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={(e) => onToggleCheck(task._id, name, e.target.checked)}
                                                />
                                                {name}
                                            </label>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}

                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            {task.isCompleted ? (
                                <button className="btn btn-ghost btn-sm" onClick={() => onCompleteClick(task._id)}>↩️ 戻す</button>
                            ) : (
                                <button className="btn btn-ghost btn-sm" onClick={() => onCompleteClick(task._id)}>✅ 完了済みタスクへ移動</button>
                            )}
                        </div>

                        <div className="flex-row gap-sm">
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => onEditClick(task)}
                            >
                                ✏️ 編集
                            </button>
                            <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => setConfirmDelete(true)}
                            >
                                🗑 削除
                            </button>
                        </div>
                    </div>
                </>
            )}

            <ConfirmDialog
                isOpen={confirmDelete}
                title="タスクの削除"
                message="このタスクを削除しますか？"
                onConfirm={() => {
                    setConfirmDelete(false);
                    onDeleteClick(task._id);
                }}
                onCancel={() => setConfirmDelete(false)}
            />
        </div>
    );
};
