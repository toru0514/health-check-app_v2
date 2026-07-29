// src/layout/Layout.js
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import './Layout.css'
import { UserQuickLink } from './UserQuickLink'

const API = process.env.REACT_APP_API_URL;

function getInitialTheme() {
    const saved = localStorage.getItem('theme')
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function Layout() {
    const [collapsed, setCollapsed] = useState(false)
    const [commonLinks, setCommonLinks] = useState([])
    const [theme, setTheme] = useState(getInitialTheme)
    const location = useLocation()

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        localStorage.setItem('theme', theme)
    }, [theme])

    const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light')

    const fetchCommonLinks = useCallback(async () => {
        try {
            const res = await fetch(`${API}/api/links`)
            const data = await res.json()
            setCommonLinks((data || []).filter(l => l.forAll))
        } catch (e) {
            console.error('Failed to load links', e)
        }
    }, [])

    useEffect(() => {
        fetchCommonLinks()
        const handler = () => fetchCommonLinks()
        window.addEventListener('links:update', handler)
        const visHandler = () => { if (!document.hidden) fetchCommonLinks() }
        document.addEventListener('visibilitychange', visHandler)
        return () => {
            window.removeEventListener('links:update', handler)
            document.removeEventListener('visibilitychange', visHandler)
        }
    }, [fetchCommonLinks])

    useEffect(() => { fetchCommonLinks() }, [location.pathname, fetchCommonLinks])

    const navItems = [
        { to: '/', icon: '📋', label: 'ホーム', end: true },
        { to: '/today', icon: '📅', label: '本日の記録' },
        { to: '/tasks', icon: '📝', label: 'タスク一覧' },
        { to: '/bulletin', icon: '📢', label: '掲示板' },
        { to: '/link-builder', icon: '🔗', label: 'リンク作成' },
        { to: '/todo', icon: '📋', label: '個人用TODOリスト' },
        { to: '/shelf', icon: '🧰', label: '棚管理' },
    ]

    const adminItems = [
        { to: '/list', icon: '📊', label: '一覧表示' },
        { to: '/names', icon: '👥', label: 'メンバー管理' },
        { to: '/admin', icon: '⚙️', label: '一括登録' },
    ]

    return (
        <div className="layout-container">
            <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
                <button className="toggle-button" onClick={() => setCollapsed(!collapsed)}>
                    {collapsed ? '☰' : '✕'}
                </button>

                {collapsed ? (
                    <div style={{ marginTop: 40 }}>
                        {navItems.map(item => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                title={item.label}
                            >
                                {item.icon}
                            </NavLink>
                        ))}
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', margin: '8px 0' }} />
                        {adminItems.map(item => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                title={item.label}
                            >
                                {item.icon}
                            </NavLink>
                        ))}
                        <button className="theme-toggle" onClick={toggleTheme} title="テーマ切替">
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                    </div>
                ) : (
                    <>
                        <h2>
                            <Link to="/" className="app-title">DailyApp</Link>
                        </h2>

                        <ul className="menu-section">
                            <li><UserQuickLink apiBase={API} /></li>
                        </ul>

                        <ul className="menu-section">
                            <p className="menu-section-label">メニュー</p>
                            {navItems.map(item => (
                                <li key={item.to}>
                                    <NavLink
                                        to={item.to}
                                        end={item.end}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        {item.icon}<span className="nav-link-text"> {item.label}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        {commonLinks.length > 0 && (
                            <ul className="menu-section">
                                <p className="menu-section-label">共通リンク</p>
                                {commonLinks.map(link => (
                                    <li key={link._id}>
                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={link.url}
                                            className="nav-link"
                                        >
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <ul className="menu-section">
                            <p className="menu-section-label">管理者向け</p>
                            {adminItems.map(item => (
                                <li key={item.to}>
                                    <NavLink
                                        to={item.to}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        {item.icon}<span className="nav-link-text"> {item.label}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        <button className="theme-toggle" onClick={toggleTheme}>
                            {theme === 'light' ? '🌙 ダーク' : '☀️ ライト'}
                        </button>
                    </>
                )}
            </aside>

            <main className="content">
                <Outlet />
            </main>
        </div>
    )
}
