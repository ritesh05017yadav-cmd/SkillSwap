import React from 'react'
import {
  Store,
  Wallet,
  CalendarCheck2,
  Presentation,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { ROLL_NUMBER } from '../data/seedData'

const NAV_ITEMS = [
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck2 },
  { id: 'mentor', label: 'Mentor Desk', icon: Presentation },
]

export default function Sidebar({
  activePage,
  onNavigate,
  activeMember,
  balance,
  activeBookingsCount,
  readyToCompleteCount,
  onRequestReset,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand-block">
          <div className="brand-logo">
            <Sparkles size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">SkillSwap</div>
            <div className="brand-sub">Peer Skill Exchange</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="roll-pill-sidebar">
          <span className="roll-pill-label">Roll No</span>
          <span className="roll-pill-value">{ROLL_NUMBER}</span>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            let badge = null
            if (item.id === 'sessions' && activeBookingsCount > 0) {
              badge = activeBookingsCount
            } else if (item.id === 'mentor' && readyToCompleteCount > 0) {
              badge = readyToCompleteCount
            }

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id)
                  onCloseMobile()
                }}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {badge !== null && <span className="nav-badge tabular">{badge}</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="member-mini-card">
            <div
              className="avatar-circle"
              style={{ background: activeMember.accent }}
            >
              {activeMember.initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {activeMember.name}
              </div>
              <div
                className="tabular"
                style={{ fontSize: '0.75rem', color: 'var(--emerald-400)', fontWeight: 600 }}
              >
                {balance} Credits Available
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ width: '100%' }}
            onClick={onRequestReset}
          >
            <RotateCcw size={15} />
            Reset Demo
          </button>
        </div>
      </aside>
    </>
  )
}
