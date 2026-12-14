import {
  CATEGORIES,
  LEVELS,
  STARTING_CREDITS,
  STORAGE_KEY,
  createInitialState,
} from '../data/seedData.js'

export const TWO_HOURS_MS = 2 * 60 * 60 * 1000

/**
 * Loads persisted state from LocalStorage, initializing once if missing or corrupted.
 */
export function loadAppState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.slots) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledger) &&
        Array.isArray(parsed.ratings)
      ) {
        return parsed
      }
    }
  } catch {
    // Fall back to fresh seed if LocalStorage is unreadable or malformed
  }
  const initial = createInitialState()
  saveAppState(initial)
  return initial
}

export function saveAppState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function resetAppState() {
  const fresh = createInitialState()
  saveAppState(fresh)
  return fresh
}

/**
 * Computes member balance strictly as:
 * STARTING_CREDITS (10) + sum(all ledger entries for that member).
 */
export function computeMemberBalance(memberId, ledger) {
  const netLedger = ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0)
  return STARTING_CREDITS + netLedger
}

export function getMemberById(members, memberId) {
  return members.find((m) => m.id === memberId) || null
}

export function getOfferRatingStats(offerId, ratings) {
  const matching = ratings.filter((r) => r.offerId === offerId)
  if (matching.length === 0) {
    return { average: 0, count: 0 }
  }
  const sum = matching.reduce((acc, r) => acc + r.score, 0)
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  }
}

export function getAvailableFutureSlots(offerId, slots, nowMs = Date.now()) {
  return slots
    .filter(
      (s) =>
        s.offerId === offerId &&
        !s.isBooked &&
        !s.bookedByBookingId &&
        s.startTime > nowMs
    )
    .sort((a, b) => a.startTime - b.startTime)
}

export function getBookingRating(bookingId, ratings) {
  return ratings.find((r) => r.bookingId === bookingId) || null
}

/**
 * Books a slot while enforcing all 7 business rules:
 * 1. Own offer check
 * 2. Past slot check
 * 3. Already booked / single learner per slot
 * 4. Max 3 active (Booked) sessions per learner
 * 5. Overlapping active sessions check
 * 6. Sufficient credits check
 * 7. Immediate credit deduction + unique booking ID + ledger entry
 */
export function bookSkillSlot(state, { learnerId, offerId, slotId }, nowMs = Date.now()) {
  const learner = getMemberById(state.members, learnerId)
  const offer = state.offers.find((o) => o.id === offerId)
  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId)

  if (!learner || !offer || !slot) {
    return { ok: false, error: 'Selected offer, slot, or member could not be found.' }
  }

  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'Self-booking is not allowed. You cannot book your own skill offer.' }
  }

  if (slot.startTime <= nowMs) {
    return { ok: false, error: 'Cannot book a past time slot. Please choose an upcoming slot.' }
  }

  const slotAlreadyTaken =
    slot.isBooked ||
    Boolean(slot.bookedByBookingId) ||
    state.bookings.some((b) => b.slotId === slotId && b.status === 'Booked')

  if (slotAlreadyTaken) {
    return { ok: false, error: 'This slot is already booked. Only one learner is allowed per slot.' }
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  )

  if (activeBookings.length >= 3) {
    return {
      ok: false,
      error: 'Maximum 3 active bookings reached. Complete or cancel an existing session before booking another.',
    }
  }

  const newEndTime = slot.startTime + offer.duration * 60 * 1000
  const conflicting = activeBookings.find(
    (b) => slot.startTime < b.endTime && b.startTime < newEndTime
  )

  if (conflicting) {
    return {
      ok: false,
      error: `Overlapping session detected with ${conflicting.id} ("${conflicting.skillTitle}"). Choose a non-overlapping slot.`,
    }
  }

  const currentBalance = computeMemberBalance(learnerId, state.ledger)
  if (currentBalance < offer.cost) {
    return {
      ok: false,
      error: `Insufficient credits: "${offer.title}" costs ${offer.cost} credits, but you have ${currentBalance}.`,
    }
  }

  const bookingId = `BK-${state.nextBookingSeq}`
  const txId = `TX-${state.nextTxSeq}`

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    endTime: newEndTime,
    duration: offer.duration,
    credits: offer.cost,
    status: 'Booked',
    createdAt: nowMs,
    cancelledAt: null,
    completedAt: null,
    refundAmount: null,
  }

  const newLedgerEntry = {
    id: txId,
    memberId: learnerId,
    type: 'BOOKING_DEBIT',
    amount: -offer.cost,
    bookingId,
    description: `Booked "${offer.title}"`,
    createdAt: nowMs,
  }

  const nextState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slotId ? { ...s, isBooked: true, bookedByBookingId: bookingId } : s
    ),
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
    nextBookingSeq: state.nextBookingSeq + 1,
    nextTxSeq: state.nextTxSeq + 1,
  }

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    message: `Booking ${bookingId} confirmed! ${offer.cost} credit${offer.cost === 1 ? '' : 's'} deducted.`,
  }
}

/**
 * Cancels a Booked session:
 * - Only allowed when status === 'Booked' and before session start time
 * - >= 2 hours before start: 100% refund
 * - < 2 hours before start: 50% refund rounded down (Math.floor)
 * - Releases slot so it becomes available again if still in the future
 */
export function previewCancellationRefund(booking, nowMs = Date.now()) {
  if (!booking || booking.status !== 'Booked') {
    return { allowed: false, reason: 'Only Booked sessions can be cancelled.', refund: 0, rateLabel: '' }
  }
  const msUntilStart = booking.startTime - nowMs
  if (msUntilStart <= 0) {
    return {
      allowed: false,
      reason: 'Session has already started and cannot be cancelled.',
      refund: 0,
      rateLabel: 'Started',
    }
  }
  const isFull = msUntilStart >= TWO_HOURS_MS
  const refund = isFull ? booking.credits : Math.floor(booking.credits * 0.5)
  return {
    allowed: true,
    isFull,
    refund,
    rateLabel: isFull ? '100% refund (2+ hrs notice)' : '50% refund rounded down (<2 hrs notice)',
  }
}

export function cancelBooking(state, { bookingId, learnerId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, error: 'Booking not found.' }
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'You can only cancel your own bookings.' }
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' }
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'This booking has already been cancelled.' }
  }

  const preview = previewCancellationRefund(booking, nowMs)
  if (!preview.allowed) {
    return { ok: false, error: preview.reason }
  }

  const txId = `TX-${state.nextTxSeq}`
  const txType = preview.isFull ? 'REFUND_100' : 'REFUND_50'
  const newLedgerEntry = {
    id: txId,
    memberId: learnerId,
    type: txType,
    amount: preview.refund,
    bookingId: booking.id,
    description: `${preview.isFull ? '100% Cancellation Refund' : '50% Late Cancellation Refund'} for "${booking.skillTitle}"`,
    createdAt: nowMs,
  }

  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === bookingId
        ? { ...b, status: 'Cancelled', cancelledAt: nowMs, refundAmount: preview.refund }
        : b
    ),
    slots: state.slots.map((s) =>
      s.id === booking.slotId
        ? { ...s, isBooked: false, bookedByBookingId: null }
        : s
    ),
    ledger: [newLedgerEntry, ...state.ledger],
    nextTxSeq: state.nextTxSeq + 1,
  }

  return {
    ok: true,
    state: nextState,
    refundAmount: preview.refund,
    message: `Booking ${booking.id} cancelled. ${preview.refund} credit${preview.refund === 1 ? '' : 's'} refunded (${preview.isFull ? '100%' : '50% rounded down'}).`,
  }
}

/**
 * Completes a session from Mentor Desk:
 * - Only mentor of booking can complete
 * - Only when status === 'Booked' (never pay for Cancelled)
 * - Only after session startTime (nowMs >= booking.startTime)
 * - Credits transferred to mentor strictly upon completion
 */
export function completeBooking(state, { bookingId, mentorId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, error: 'Booking not found.' }
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the assigned mentor can complete this session.' }
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions can never be completed or paid.' }
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session is already marked as Completed.' }
  }
  if (nowMs < booking.startTime) {
    return {
      ok: false,
      error: 'Session cannot be completed before its scheduled start time.',
    }
  }

  const txId = `TX-${state.nextTxSeq}`
  const payoutEntry = {
    id: txId,
    memberId: mentorId,
    type: 'MENTOR_PAYOUT',
    amount: booking.credits,
    bookingId: booking.id,
    description: `Mentor payout for "${booking.skillTitle}"`,
    createdAt: nowMs,
  }

  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'Completed', completedAt: nowMs } : b
    ),
    ledger: [payoutEntry, ...state.ledger],
    nextTxSeq: state.nextTxSeq + 1,
  }

  return {
    ok: true,
    state: nextState,
    message: `Session ${booking.id} completed! +${booking.credits} credit${booking.credits === 1 ? '' : 's'} transferred to your wallet.`,
  }
}

/**
 * Submits a 1–5 rating for a Completed session (one rating per completed booking).
 */
export function submitSessionRating(state, { bookingId, learnerId, score }, nowMs = Date.now()) {
  const numericScore = Number(score)
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    return { ok: false, error: 'Rating must be a whole number from 1 to 5.' }
  }

  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, error: 'Booking not found.' }
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended can rate this session.' }
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Sessions can only be rated after completion.' }
  }
  if (state.ratings.some((r) => r.bookingId === bookingId)) {
    return { ok: false, error: 'You have already submitted a rating for this session.' }
  }

  const newRating = {
    id: `RAT-${state.nextRatingSeq}`,
    offerId: booking.offerId,
    bookingId: booking.id,
    learnerId,
    score: numericScore,
    createdAt: nowMs,
  }

  const nextState = {
    ...state,
    ratings: [newRating, ...state.ratings],
    nextRatingSeq: state.nextRatingSeq + 1,
  }

  return {
    ok: true,
    state: nextState,
    message: `Rated "${booking.skillTitle}" ${numericScore}/5. Offer average rating updated!`,
  }
}

/**
 * Creates a new skill offer with at least one validated future slot.
 */
export function createOffer(
  state,
  { mentorId, title, category, level, duration, cost, description, slotTimes },
  nowMs = Date.now()
) {
  const trimmedTitle = (title || '').trim()
  const trimmedDesc = (description || '').trim()
  const parsedDuration = Number(duration)
  const parsedCost = Number(cost)

  if (trimmedTitle.length < 3 || trimmedTitle.length > 90) {
    return { ok: false, error: 'Skill title must be between 3 and 90 characters.' }
  }
  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid skill category.' }
  }
  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' }
  }
  if (!Number.isInteger(parsedDuration) || parsedDuration < 15 || parsedDuration > 180) {
    return { ok: false, error: 'Duration must be a whole number between 15 and 180 minutes.' }
  }
  if (!Number.isInteger(parsedCost) || parsedCost < 1 || parsedCost > 20) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 20.' }
  }
  if (trimmedDesc.length < 10) {
    return { ok: false, error: 'Please enter a brief description (at least 10 characters).' }
  }
  if (!Array.isArray(slotTimes) || slotTimes.length === 0) {
    return { ok: false, error: 'Add at least one future time slot for this offer.' }
  }

  const validTimestamps = []
  const durationMs = parsedDuration * 60 * 1000

  for (const ts of slotTimes) {
    if (!Number.isFinite(ts) || ts <= nowMs) {
      return { ok: false, error: 'Every slot must be strictly in the future.' }
    }
    const overlapsExisting = validTimestamps.some(
      (existing) => ts < existing + durationMs && existing < ts + durationMs
    )
    if (overlapsExisting) {
      return { ok: false, error: 'Two added slots on this offer overlap with each other.' }
    }
    validTimestamps.push(ts)
  }

  const offerId = `offer-${state.nextOfferSeq}`
  const newOffer = {
    id: offerId,
    title: trimmedTitle,
    mentorId,
    category,
    level,
    duration: parsedDuration,
    cost: parsedCost,
    description: trimmedDesc,
    createdAt: nowMs,
  }

  let slotSeq = state.nextSlotSeq
  const newSlots = validTimestamps
    .sort((a, b) => a - b)
    .map((ts) => {
      const slot = {
        id: `slot-${slotSeq}`,
        offerId,
        startTime: ts,
        isBooked: false,
        bookedByBookingId: null,
      }
      slotSeq += 1
      return slot
    })

  const nextState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
    nextOfferSeq: state.nextOfferSeq + 1,
    nextSlotSeq: slotSeq,
  }

  return {
    ok: true,
    state: nextState,
    offer: newOffer,
    message: `Published "${trimmedTitle}" with ${newSlots.length} future slot${newSlots.length === 1 ? '' : 's'}.`,
  }
}
