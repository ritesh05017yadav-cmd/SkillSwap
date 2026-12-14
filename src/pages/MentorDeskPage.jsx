import React, { useState, useMemo } from 'react'
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Ban,
  Star,
  CalendarPlus,
} from 'lucide-react'
import { CATEGORIES, LEVELS } from '../data/seedData'
import StatusBadge from '../components/StatusBadge'
import {
  formatDate,
  formatDateTime,
  formatTimeRange,
  formatRelativeWindow,
  toDatetimeLocalValue,
} from '../utils/formatters'
import {
  getAvailableFutureSlots,
  getMemberById,
  getOfferRatingStats,
} from '../utils/skillSwapEngine'

export default function MentorDeskPage({
  state,
  activeMember,
  onCreateOffer,
  onCompleteBooking,
}) {
  const nowMs = Date.now()
  const defaultSlotValue = toDatetimeLocalValue(nowMs + 3 * 60 * 60 * 1000)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [level, setLevel] = useState(LEVELS[1])
  const [duration, setDuration] = useState(45)
  const [cost, setCost] = useState(2)
  const [description, setDescription] = useState('')
  const [slotInput, setSlotInput] = useState(defaultSlotValue)
  const [slotTimes, setSlotTimes] = useState([])
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime)
  }, [state.bookings, activeMember.id])

  const myOffers = useMemo(() => {
    return state.offers.filter((o) => o.mentorId === activeMember.id)
  }, [state.offers, activeMember.id])

  function addSlotFromInput() {
    setFormError('')
    if (!slotInput) {
      setFormError('Please choose a valid future date and time before adding a slot.')
      return
    }
    const ts = new Date(slotInput).getTime()
    if (!Number.isFinite(ts) || ts <= Date.now()) {
      setFormError('Slot time must be strictly in the future.')
      return
    }
    if (slotTimes.some((existing) => Math.abs(existing - ts) < 60 * 1000)) {
      setFormError('That exact slot time is already added.')
      return
    }
    setSlotTimes((prev) => [...prev, ts].sort((a, b) => a - b))
  }

  function addPresetSlot(hoursFromNow) {
    setFormError('')
    const d = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000)
    d.setMinutes(0, 0, 0)
    let ts = d.getTime()
    if (ts <= Date.now()) ts += 60 * 60 * 1000
    if (slotTimes.some((existing) => Math.abs(existing - ts) < 60 * 1000)) {
      ts += 2 * 60 * 60 * 1000
    }
    setSlotTimes((prev) => [...prev, ts].sort((a, b) => a - b))
  }

  function removeSlot(ts) {
    setSlotTimes((prev) => prev.filter((item) => item !== ts))
  }

  function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setFormSuccess('')

    const result = onCreateOffer({
      title,
      category,
      level,
      duration,
      cost,
      description,
      slotTimes,
    })

    if (!result.ok) {
      setFormError(result.error)
      return
    }

    setTitle('')
    setDescription('')
    setDuration(45)
    setCost(2)
    setSlotTimes([])
    setFormSuccess(result.message)
  }

  return (
    <div className="page-container">
      <div className="mentor-layout">
        {/* Create Skill Offer Form */}
        <section className="surface-card">
          <div className="section-header" style={{ marginBottom: '12px' }}>
            <div>
              <h2 className="section-title">Create Skill Offer</h2>
              <p className="section-subtitle">
                Publishing as <strong>{activeMember.name}</strong>
              </p>
            </div>
          </div>

          {formError && (
            <div className="alert alert-error" style={{ marginBottom: '12px' }}>
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="alert alert-success" style={{ marginBottom: '12px' }}>
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{formSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div>
              <label className="field-label" htmlFor="offer-title">
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                className="control-input"
                placeholder="e.g. TypeScript Generics & Type Narrowing"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-row-2">
              <div>
                <label className="field-label" htmlFor="offer-category">
                  Category *
                </label>
                <select
                  id="offer-category"
                  className="control-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="offer-level">
                  Level *
                </label>
                <select
                  id="offer-level"
                  className="control-select"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div>
                <label className="field-label" htmlFor="offer-duration">
                  Duration (mins) *
                </label>
                <input
                  id="offer-duration"
                  type="number"
                  min={15}
                  max={180}
                  step={5}
                  className="control-input"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="offer-cost">
                  Credit Cost *
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={20}
                  step={1}
                  className="control-input"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="offer-desc">
                Session Overview *
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                className="control-textarea"
                placeholder="What learners will build, debug, or practice during this session..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="offer-slot-input">
                Future Time Slots (at least 1 required) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  id="offer-slot-input"
                  type="datetime-local"
                  className="control-input"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={addSlotFromInput}
                >
                  <Plus size={15} />
                  Add
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => addPresetSlot(3)}
                >
                  <CalendarPlus size={13} /> +3h
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => addPresetSlot(24)}
                >
                  <CalendarPlus size={13} /> Tomorrow
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => addPresetSlot(72)}
                >
                  <CalendarPlus size={13} /> +3 Days
                </button>
              </div>

              {slotTimes.length > 0 && (
                <div className="slot-builder-list">
                  {slotTimes.map((ts) => (
                    <div key={ts} className="slot-builder-item tabular">
                      <span>{formatDateTime(ts)}</span>
                      <button
                        type="button"
                        onClick={() => removeSlot(ts)}
                        aria-label="Remove slot"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#fda4af',
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '4px' }}>
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Mentor Bookings & Published Offers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="surface-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  Mentor Bookings Queue ({mentorBookings.length})
                </h2>
                <p className="section-subtitle">
                  Sorted by start time. Credits transfer strictly after completion (never for
                  cancelled sessions).
                </p>
              </div>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="empty-state">
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  No bookings received yet for {activeMember.name}.
                </p>
                <p style={{ fontSize: '0.84rem', marginTop: '6px' }}>
                  Switch to another member and book one of {activeMember.name}&apos;s offers to see
                  it here.
                </p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Skill & Learner</th>
                      <th>Schedule</th>
                      <th>Payout</th>
                      <th>Status</th>
                      <th>Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mentorBookings.map((booking) => {
                      const learner = getMemberById(state.members, booking.learnerId)
                      const hasStarted = nowMs >= booking.startTime

                      return (
                        <tr key={booking.id}>
                          <td>
                            <span className="mono-id">{booking.id}</span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{booking.skillTitle}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                              Learner: {learner?.name || 'Peer'}
                            </div>
                          </td>
                          <td className="tabular">
                            <div style={{ fontWeight: 500 }}>{formatDate(booking.startTime)}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                              {formatTimeRange(booking.startTime, booking.duration)}
                            </div>
                          </td>
                          <td className="tabular" style={{ fontWeight: 700 }}>
                            {booking.credits} Cr
                          </td>
                          <td>
                            <StatusBadge status={booking.status} />
                          </td>
                          <td>
                            {booking.status === 'Completed' && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: 'var(--emerald-400)',
                                  fontWeight: 600,
                                  fontSize: '0.82rem',
                                }}
                              >
                                <CheckCircle2 size={15} />
                                Paid +{booking.credits} Cr
                              </span>
                            )}

                            {booking.status === 'Cancelled' && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  color: 'var(--text-muted)',
                                  fontSize: '0.8rem',
                                }}
                              >
                                <Ban size={14} />
                                Cancelled — No Payout
                              </span>
                            )}

                            {booking.status === 'Booked' && (
                              hasStarted ? (
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => onCompleteBooking(booking.id)}
                                >
                                  <CheckCircle2 size={14} />
                                  Complete & Collect +{booking.credits} Cr
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  disabled
                                  title="Completion is only allowed after session start time"
                                >
                                  <Clock size={14} />
                                  Starts {formatRelativeWindow(booking.startTime, nowMs)}
                                </button>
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

          <section className="surface-card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Your Published Offers ({myOffers.length})</h3>
                <p className="section-subtitle">
                  Live slot availability and learner ratings for {activeMember.name}
                </p>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Skill Title</th>
                    <th>Category</th>
                    <th>Duration</th>
                    <th>Cost</th>
                    <th>Open Slots</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {myOffers.map((offer) => {
                    const openSlots = getAvailableFutureSlots(offer.id, state.slots, nowMs)
                    const stats = getOfferRatingStats(offer.id, state.ratings)
                    return (
                      <tr key={offer.id}>
                        <td style={{ fontWeight: 600 }}>{offer.title}</td>
                        <td>
                          <span className="badge badge-category">{offer.category}</span>
                        </td>
                        <td className="tabular">{offer.duration}m</td>
                        <td className="tabular">{offer.cost} Cr</td>
                        <td className="tabular">
                          {openSlots.length === 0 ? (
                            <StatusBadge status="Fully Booked" />
                          ) : (
                            `${openSlots.length} open`
                          )}
                        </td>
                        <td className="tabular" style={{ color: 'var(--amber-400)', fontWeight: 600 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Star size={14} fill="currentColor" />
                            {stats.count > 0 ? `${stats.average} (${stats.count})` : 'New'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
