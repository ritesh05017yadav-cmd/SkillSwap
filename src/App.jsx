import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import BookingModal from './components/BookingModal'
import ConfirmModal from './components/ConfirmModal'
import ToastBanner from './components/ToastBanner'
import MarketplacePage from './pages/MarketplacePage'
import WalletPage from './pages/WalletPage'
import MySessionsPage from './pages/MySessionsPage'
import MentorDeskPage from './pages/MentorDeskPage'
import {
  bookSkillSlot,
  cancelBooking,
  completeBooking,
  computeMemberBalance,
  createOffer,
  getMemberById,
  getOfferRatingStats,
  loadAppState,
  resetAppState,
  saveAppState,
  submitSessionRating,
} from './utils/skillSwapEngine'

export default function App() {
  const [state, setState] = useState(() => loadAppState())
  const [activePage, setActivePage] = useState('marketplace')
  const [selectedOfferId, setSelectedOfferId] = useState(null)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveAppState(state)
  }, [state])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4800)
    return () => clearTimeout(timer)
  }, [toast])

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() })
  }, [])

  const activeMember = useMemo(
    () => getMemberById(state.members, state.activeMemberId) || state.members[0],
    [state.members, state.activeMemberId]
  )

  const balance = useMemo(
    () => computeMemberBalance(activeMember.id, state.ledger),
    [activeMember.id, state.ledger]
  )

  const activeBookingsCount = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      ).length,
    [state.bookings, activeMember.id]
  )

  const readyToCompleteCount = useMemo(() => {
    const now = Date.now()
    return state.bookings.filter(
      (b) => b.mentorId === activeMember.id && b.status === 'Booked' && now >= b.startTime
    ).length
  }, [state.bookings, activeMember.id])

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) || null,
    [state.offers, selectedOfferId]
  )

  function handleSwitchMember(memberId) {
    setState((prev) => ({ ...prev, activeMemberId: memberId }))
    setSelectedOfferId(null)
    const target = getMemberById(state.members, memberId)
    if (target) {
      showToast('success', `Switched active member to ${target.name}.`)
    }
  }

  function handleConfirmBooking(offerId, slotId) {
    const result = bookSkillSlot(state, {
      learnerId: activeMember.id,
      offerId,
      slotId,
    })
    if (!result.ok) {
      showToast('error', result.error)
      return result
    }
    setState(result.state)
    showToast('success', result.message)
    return result
  }

  function handleCancelBooking(bookingId) {
    const result = cancelBooking(state, {
      bookingId,
      learnerId: activeMember.id,
    })
    if (!result.ok) {
      showToast('error', result.error)
      return result
    }
    setState(result.state)
    showToast('success', result.message)
    return result
  }

  function handleRateBooking(bookingId, score) {
    const result = submitSessionRating(state, {
      bookingId,
      learnerId: activeMember.id,
      score,
    })
    if (!result.ok) {
      showToast('error', result.error)
      return result
    }
    setState(result.state)
    showToast('success', result.message)
    return result
  }

  function handleCreateOffer(payload) {
    const result = createOffer(state, {
      ...payload,
      mentorId: activeMember.id,
    })
    if (!result.ok) {
      showToast('error', result.error)
      return result
    }
    setState(result.state)
    showToast('success', result.message)
    return result
  }

  function handleCompleteBooking(bookingId) {
    const result = completeBooking(state, {
      bookingId,
      mentorId: activeMember.id,
    })
    if (!result.ok) {
      showToast('error', result.error)
      return result
    }
    setState(result.state)
    showToast('success', result.message)
    return result
  }

  function handleResetDemo() {
    const fresh = resetAppState()
    setState(fresh)
    setSelectedOfferId(null)
    setResetModalOpen(false)
    setActivePage('marketplace')
    showToast('success', 'Demo data has been reset to initial state.')
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        activeMember={activeMember}
        balance={balance}
        activeBookingsCount={activeBookingsCount}
        readyToCompleteCount={readyToCompleteCount}
        onRequestReset={() => setResetModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-column">
        <Topbar
          activePage={activePage}
          members={state.members}
          activeMemberId={activeMember.id}
          ledger={state.ledger}
          balance={balance}
          onSwitchMember={handleSwitchMember}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main>
          {activePage === 'marketplace' && (
            <MarketplacePage
              state={state}
              activeMember={activeMember}
              balance={balance}
              activeBookingsCount={activeBookingsCount}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
            />
          )}

          {activePage === 'wallet' && (
            <WalletPage
              activeMember={activeMember}
              ledger={state.ledger}
              balance={balance}
            />
          )}

          {activePage === 'sessions' && (
            <MySessionsPage
              state={state}
              activeMember={activeMember}
              onCancelBooking={handleCancelBooking}
              onRateBooking={handleRateBooking}
            />
          )}

          {activePage === 'mentor' && (
            <MentorDeskPage
              state={state}
              activeMember={activeMember}
              onCreateOffer={handleCreateOffer}
              onCompleteBooking={handleCompleteBooking}
            />
          )}
        </main>
      </div>

      {selectedOffer && (
        <BookingModal
          offer={selectedOffer}
          mentor={getMemberById(state.members, selectedOffer.mentorId)}
          slots={state.slots}
          activeMember={activeMember}
          balance={balance}
          activeBookingsCount={activeBookingsCount}
          ratingStats={getOfferRatingStats(selectedOffer.id, state.ratings)}
          onClose={() => setSelectedOfferId(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}

      {resetModalOpen && (
        <ConfirmModal
          title="Reset Demo Data?"
          message="This will erase all custom offers, bookings, ratings, and ledger history from LocalStorage and restore the initial 4 members and 14 sample skill offers."
          confirmLabel="Reset Everything"
          confirmVariant="btn-danger"
          onConfirm={handleResetDemo}
          onClose={() => setResetModalOpen(false)}
        />
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
