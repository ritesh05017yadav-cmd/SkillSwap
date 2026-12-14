import React, { useState, useMemo } from 'react'
import { Star, XCircle, Clock, CheckCircle2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import ConfirmModal from '../components/ConfirmModal'
import { formatDate, formatTimeRange } from '../utils/formatters'
import {
  getBookingRating,
  getMemberById,
  previewCancellationRefund,
} from '../utils/skillSwapEngine'

export default function MySessionsPage({
  state,
  activeMember,
  onCancelBooking,
  onRateBooking,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [hoverStars, setHoverStars] = useState({})

  const nowMs = Date.now()

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .sort((a, b) => b.startTime - a.startTime)
  }, [state.bookings, activeMember.id])

  const activeCount = myBookings.filter((b) => b.status === 'Booked').length

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'ALL') return myBookings
    return myBookings.filter((b) => b.status === statusFilter)
  }, [myBookings, statusFilter])

  const cancelPreview = cancelTarget
    ? previewCancellationRefund(cancelTarget, nowMs)
    : null

  return (
    <div className="page-container">
      <section className="surface-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">My Learning Sessions</h2>
            <p className="section-subtitle">
              Active bookings: <strong className="tabular">{activeCount} / 3</strong> · Cancel at
              least 2h before start for 100% refund, or within 2h for 50% (rounded down).
            </p>
          </div>

          <div className="tab-pills" role="tablist" aria-label="Filter sessions by status">
            {['ALL', 'Booked', 'Completed', 'Cancelled'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tab-pill ${statusFilter === tab ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab === 'ALL' ? `All (${myBookings.length})` : tab}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              No {statusFilter === 'ALL' ? '' : statusFilter.toLowerCase() + ' '}sessions found for{' '}
              {activeMember.name}.
            </p>
            <p style={{ fontSize: '0.85rem', marginTop: '6px' }}>
              Head over to the Marketplace to book a skill session with a peer mentor.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Skill</th>
                  <th>Mentor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Actions / Rating</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const mentor = getMemberById(state.members, booking.mentorId)
                  const existingRating = getBookingRating(booking.id, state.ratings)
                  const preview = previewCancellationRefund(booking, nowMs)
                  const hovered = hoverStars[booking.id] || 0

                  return (
                    <tr key={booking.id}>
                      <td>
                        <span className="mono-id">{booking.id}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{booking.skillTitle}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {booking.duration} mins
                        </div>
                      </td>
                      <td>{mentor?.name || 'Mentor'}</td>
                      <td className="tabular">
                        {formatDate(booking.startTime)}
                      </td>
                      <td className="tabular">
                        {formatTimeRange(booking.startTime, booking.duration)}
                      </td>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {booking.credits} Cr
                      </td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        {booking.status === 'Booked' && (
                          preview.allowed ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => setCancelTarget(booking)}
                              >
                                <XCircle size={14} />
                                Cancel ({preview.isFull ? '100%' : '50%'} refund)
                              </button>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                Refunds {preview.refund} Cr
                              </span>
                            </div>
                          ) : (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '0.78rem',
                                color: 'var(--amber-400)',
                                fontWeight: 600,
                              }}
                            >
                              <Clock size={14} />
                              Session started — awaiting mentor
                            </span>
                          )
                        )}

                        {booking.status === 'Cancelled' && (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Refunded <strong className="tabular">{booking.refundAmount ?? 0} Cr</strong>
                          </span>
                        )}

                        {booking.status === 'Completed' && (
                          existingRating ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span
                                className="badge badge-completed tabular"
                                title="You rated this session"
                              >
                                <CheckCircle2 size={12} />
                                Rated {existingRating.score}/5 ★
                              </span>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                                Rate mentor (1–5):
                              </span>
                              <div className="star-picker">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    className={`star-btn ${star <= hovered ? 'lit' : ''}`}
                                    aria-label={`Rate ${star} out of 5 stars`}
                                    onMouseEnter={() =>
                                      setHoverStars((prev) => ({ ...prev, [booking.id]: star }))
                                    }
                                    onMouseLeave={() =>
                                      setHoverStars((prev) => ({ ...prev, [booking.id]: 0 }))
                                    }
                                    onClick={() => onRateBooking(booking.id, star)}
                                  >
                                    <Star
                                      size={18}
                                      fill={star <= hovered ? 'currentColor' : 'none'}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {cancelTarget && cancelPreview && (
        <ConfirmModal
          title={`Cancel ${cancelTarget.id}?`}
          message={`Are you sure you want to cancel "${cancelTarget.skillTitle}"? This will immediately release the time slot back to the Marketplace.`}
          detail={
            <span>
              Policy applied: <strong>{cancelPreview.rateLabel}</strong>. You will receive{' '}
              <strong>
                {cancelPreview.refund} of {cancelTarget.credits} credits
              </strong>{' '}
              back into your wallet.
            </span>
          }
          confirmLabel={`Confirm Cancel (+${cancelPreview.refund} Cr)`}
          confirmVariant="btn-danger"
          onConfirm={() => {
            onCancelBooking(cancelTarget.id)
            setCancelTarget(null)
          }}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  )
}
