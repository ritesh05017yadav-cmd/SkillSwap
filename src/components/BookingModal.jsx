import React, { useState, useEffect } from 'react'
import { X, Calendar, Clock, Coins, AlertCircle, CheckCircle2, Lock } from 'lucide-react'
import StatusBadge from './StatusBadge'
import {
  formatDate,
  formatTimeRange,
  formatRelativeWindow,
} from '../utils/formatters'

export default function BookingModal({
  offer,
  mentor,
  slots,
  activeMember,
  balance,
  activeBookingsCount,
  ratingStats,
  onClose,
  onConfirmBooking,
}) {
  const [selectedSlotId, setSelectedSlotId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const nowMs = Date.now()
  const sortedSlots = [...slots]
    .filter((s) => s.offerId === offer.id)
    .sort((a, b) => a.startTime - b.startTime)

  useEffect(() => {
    const firstOpen = sortedSlots.find(
      (s) => !s.isBooked && !s.bookedByBookingId && s.startTime > nowMs
    )
    setSelectedSlotId(firstOpen ? firstOpen.id : null)
    setErrorMsg('')
  }, [offer.id])

  const isOwnOffer = offer.mentorId === activeMember.id

  function handleSubmit(e) {
    e.preventDefault()
    if (!selectedSlotId) {
      setErrorMsg('Please select an available time slot.')
      return
    }
    const result = onConfirmBooking(offer.id, selectedSlotId)
    if (!result.ok) {
      setErrorMsg(result.error)
    } else {
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-category">{offer.category}</span>
              <StatusBadge status={offer.level} />
              {isOwnOffer && <StatusBadge status="Your Offer" />}
            </div>
            <h2 style={{ fontSize: '1.22rem', fontWeight: 800 }}>{offer.title}</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Mentored by <strong style={{ color: 'var(--text-primary)' }}>{mentor?.name}</strong> ·{' '}
              {ratingStats.count > 0 ? `${ratingStats.average} ★ (${ratingStats.count})` : 'New offer'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close booking dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {offer.description}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            padding: '12px',
            borderRadius: '12px',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Duration</div>
            <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <Clock size={14} color="var(--violet-500)" /> {offer.duration} mins
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Session Cost</div>
            <div className="tabular" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <Coins size={14} color="var(--amber-400)" /> {offer.cost} Credits
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Your Balance</div>
            <div
              className="tabular"
              style={{
                fontWeight: 700,
                color: balance >= offer.cost ? 'var(--emerald-400)' : 'var(--rose-400)',
                marginTop: '2px',
              }}
            >
              {balance} Cr ({activeBookingsCount}/3 active)
            </div>
          </div>
        </div>

        {isOwnOffer && (
          <div className="alert alert-error">
            <Lock size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              This is your own skill offer. Self-booking is disabled to keep credit exchange fair.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="alert alert-error">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div className="field-label">Select a Time Slot (1 learner per slot)</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sortedSlots.map((slot) => {
                const isPast = slot.startTime <= nowMs
                const isTaken = slot.isBooked || Boolean(slot.bookedByBookingId)
                const isSelected = selectedSlotId === slot.id

                return (
                  <button
                    key={slot.id}
                    type="button"
                    className={`slot-option ${isSelected ? 'selected' : ''} ${
                      isPast || isTaken ? 'unavailable' : ''
                    }`}
                    onClick={() => {
                      setSelectedSlotId(slot.id)
                      setErrorMsg('')
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} color="var(--violet-500)" />
                        {formatDate(slot.startTime)} · {formatTimeRange(slot.startTime, offer.duration)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {formatRelativeWindow(slot.startTime, nowMs)}
                      </span>
                    </div>
                    <div>
                      {isTaken ? (
                        <StatusBadge status="Booked" />
                      ) : isPast ? (
                        <span className="badge badge-cancelled">Past Slot</span>
                      ) : isSelected ? (
                        <span className="badge badge-completed">
                          <CheckCircle2 size={12} /> Selected
                        </span>
                      ) : (
                        <span className="badge badge-category">Available</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              paddingTop: '8px',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isOwnOffer || sortedSlots.length === 0}
            >
              Confirm & Pay {offer.cost} Credit{offer.cost === 1 ? '' : 's'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
