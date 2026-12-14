import React from 'react'
import { Coins, Menu, GraduationCap, Users } from 'lucide-react'
import { ROLL_NUMBER } from '../data/seedData'
import { computeMemberBalance } from '../utils/skillSwapEngine'

const PAGE_TITLES = {
  marketplace: 'Skill Marketplace',
  wallet: 'Credit Wallet & Ledger',
  sessions: 'My Booked Sessions',
  mentor: 'Mentor Desk',
}

export default function Topbar({
  activePage,
  members,
  activeMemberId,
  ledger,
  balance,
  onSwitchMember,
  onOpenMobileMenu,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="topbar-title">{PAGE_TITLES[activePage] || 'SkillSwap'}</h1>
        </div>
      </div>

      <div className="topbar-right">
        <div className="roll-badge-topbar tabular" title="College Roll Number">
          <GraduationCap size={15} />
          <span>Roll: {ROLL_NUMBER}</span>
        </div>

        <div className="credit-pill tabular" title="Current Wallet Balance">
          <Coins size={15} />
          <span>{balance} Cr</span>
        </div>

        <label className="member-switcher-wrap">
          <Users size={14} color="var(--text-muted)" />
          <span className="member-switcher-label">Member</span>
          <select
            className="member-select"
            value={activeMemberId}
            onChange={(e) => onSwitchMember(e.target.value)}
            aria-label="Switch demo member"
          >
            {members.map((m) => {
              const memberBal = computeMemberBalance(m.id, ledger)
              return (
                <option key={m.id} value={m.id}>
                  {m.name} ({memberBal} Cr)
                </option>
              )
            })}
          </select>
        </label>
      </div>
    </header>
  )
}
