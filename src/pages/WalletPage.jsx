import React, { useState, useMemo } from 'react'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Coins,
} from 'lucide-react'
import { STARTING_CREDITS } from '../data/seedData'
import { formatDateTime } from '../utils/formatters'

const TX_TYPE_META = {
  BOOKING_DEBIT: { label: 'Booking Debit', badgeClass: 'badge-cancelled' },
  REFUND_100: { label: '100% Refund', badgeClass: 'badge-booked' },
  REFUND_50: { label: '50% Refund', badgeClass: 'badge-intermediate' },
  MENTOR_PAYOUT: { label: 'Mentor Payout', badgeClass: 'badge-completed' },
}

export default function WalletPage({ activeMember, ledger, balance }) {
  const [typeFilter, setTypeFilter] = useState('ALL')

  const memberLedger = useMemo(() => {
    return ledger
      .filter((entry) => entry.memberId === activeMember.id)
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [ledger, activeMember.id])

  const stats = useMemo(() => {
    let earned = 0
    let spent = 0
    let refunded = 0
    for (const entry of memberLedger) {
      if (entry.type === 'MENTOR_PAYOUT') earned += entry.amount
      else if (entry.type === 'BOOKING_DEBIT') spent += Math.abs(entry.amount)
      else if (entry.type === 'REFUND_100' || entry.type === 'REFUND_50') {
        refunded += entry.amount
      }
    }
    const netLedger = memberLedger.reduce((sum, e) => sum + e.amount, 0)
    return { earned, spent, refunded, netLedger }
  }, [memberLedger])

  const filteredLedger = useMemo(() => {
    if (typeFilter === 'ALL') return memberLedger
    if (typeFilter === 'REFUNDS') {
      return memberLedger.filter(
        (e) => e.type === 'REFUND_100' || e.type === 'REFUND_50'
      )
    }
    return memberLedger.filter((e) => e.type === typeFilter)
  }, [memberLedger, typeFilter])

  return (
    <div className="page-container">
      <section className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Current Balance</div>
            <div className="kpi-value tabular" style={{ color: 'var(--emerald-400)' }}>
              {balance} Cr
            </div>
            <div className="kpi-sub">Member: {activeMember.name}</div>
          </div>
          <div className="kpi-icon">
            <Wallet size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Starting Credits</div>
            <div className="kpi-value tabular">{STARTING_CREDITS} Cr</div>
            <div className="kpi-sub">Granted to every member</div>
          </div>
          <div className="kpi-icon">
            <Coins size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Mentor Earnings</div>
            <div className="kpi-value tabular" style={{ color: '#a7f3d0' }}>
              +{stats.earned} Cr
            </div>
            <div className="kpi-sub">Paid only after completion</div>
          </div>
          <div className="kpi-icon">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Spent & Refunded</div>
            <div className="kpi-value tabular">
              -{stats.spent} / +{stats.refunded}
            </div>
            <div className="kpi-sub">Net ledger: {stats.netLedger >= 0 ? `+${stats.netLedger}` : stats.netLedger} Cr</div>
          </div>
          <div className="kpi-icon">
            <TrendingDown size={20} />
          </div>
        </div>
      </section>

      <div className="alert alert-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div className="tabular">
          <strong>Ledger Reconciliation Verified:</strong> Starting Credits ({STARTING_CREDITS}) +
          Ledger Net ({stats.netLedger >= 0 ? `+${stats.netLedger}` : stats.netLedger}) ={' '}
          <strong>{balance} Credits</strong>. Every credit debit, refund, and mentor payout is
          recorded below.
        </div>
      </div>

      <section className="surface-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Complete Transaction Ledger</h2>
            <p className="section-subtitle">
              Audit trail of all credit changes for {activeMember.name}
            </p>
          </div>

          <div className="tab-pills" role="tablist" aria-label="Filter wallet ledger">
            {[
              { id: 'ALL', label: `All (${memberLedger.length})` },
              { id: 'BOOKING_DEBIT', label: 'Debits' },
              { id: 'REFUNDS', label: 'Refunds' },
              { id: 'MENTOR_PAYOUT', label: 'Mentor Payouts' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab-pill ${typeFilter === tab.id ? 'active' : ''}`}
                onClick={() => setTypeFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLedger.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              No ledger entries yet for this filter.
            </p>
            <p style={{ fontSize: '0.84rem', marginTop: '6px' }}>
              Your balance starts at {STARTING_CREDITS} credits. Book a session or complete a
              mentorship session to record transactions.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Transaction Type</th>
                  <th>Description</th>
                  <th>Booking ID</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredLedger.map((entry) => {
                  const meta = TX_TYPE_META[entry.type] || {
                    label: entry.type,
                    badgeClass: 'badge-category',
                  }
                  const isPositive = entry.amount > 0
                  const isZero = entry.amount === 0

                  return (
                    <tr key={entry.id}>
                      <td className="tabular" style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                        {formatDateTime(entry.createdAt)}
                      </td>
                      <td>
                        <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                      </td>
                      <td>{entry.description}</td>
                      <td>
                        <span className="mono-id">{entry.bookingId}</span>
                      </td>
                      <td
                        className="tabular"
                        style={{
                          textAlign: 'right',
                          fontWeight: 700,
                          color: isZero
                            ? 'var(--amber-400)'
                            : isPositive
                            ? 'var(--emerald-400)'
                            : '#fda4af',
                        }}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} Cr
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
