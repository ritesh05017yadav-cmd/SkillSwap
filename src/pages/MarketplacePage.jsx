import React, { useState, useMemo } from 'react'
import {
  Search,
  Sparkles,
  Coins,
  CalendarCheck2,
  Layers,
  CalendarClock,
  RotateCcw,
} from 'lucide-react'
import { CATEGORIES, LEVELS, ROLL_NUMBER } from '../data/seedData'
import {
  getAvailableFutureSlots,
  getMemberById,
  getOfferRatingStats,
} from '../utils/skillSwapEngine'
import SkillOfferCard from '../components/SkillOfferCard'

export default function MarketplacePage({
  state,
  activeMember,
  balance,
  activeBookingsCount,
  onSelectOffer,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [levelFilter, setLevelFilter] = useState('All')
  const [sortBy, setSortBy] = useState('rating-desc')

  const nowMs = Date.now()

  const enrichedOffers = useMemo(() => {
    return state.offers.map((offer) => {
      const mentor = getMemberById(state.members, offer.mentorId)
      const ratingStats = getOfferRatingStats(offer.id, state.ratings)
      const availableSlots = getAvailableFutureSlots(offer.id, state.slots, nowMs)
      return {
        offer,
        mentor,
        ratingStats,
        availableSlots,
      }
    })
  }, [state.offers, state.members, state.ratings, state.slots, nowMs])

  const totalOpenSlots = useMemo(
    () => enrichedOffers.reduce((sum, item) => sum + item.availableSlots.length, 0),
    [enrichedOffers]
  )

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = enrichedOffers.filter(({ offer, mentor }) => {
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        offer.description.toLowerCase().includes(q) ||
        (mentor?.name || '').toLowerCase().includes(q)
      const matchesCategory = categoryFilter === 'All' || offer.category === categoryFilter
      const matchesLevel = levelFilter === 'All' || offer.level === levelFilter
      return matchesSearch && matchesCategory && matchesLevel
    })

    list.sort((a, b) => {
      if (sortBy === 'price-asc') return a.offer.cost - b.offer.cost
      if (sortBy === 'price-desc') return b.offer.cost - a.offer.cost
      if (sortBy === 'rating-asc') return a.ratingStats.average - b.ratingStats.average
      if (sortBy === 'slots-desc') return b.availableSlots.length - a.availableSlots.length
      // Default: rating-desc, tie-break by available slots
      if (b.ratingStats.average !== a.ratingStats.average) {
        return b.ratingStats.average - a.ratingStats.average
      }
      return b.availableSlots.length - a.availableSlots.length
    })

    return list
  }, [enrichedOffers, searchQuery, categoryFilter, levelFilter, sortBy])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    levelFilter !== 'All' ||
    sortBy !== 'rating-desc'

  return (
    <div className="page-container">
      <section className="hero-banner">
        <div>
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            Peer-to-Peer Credit Economy
          </div>
          <h2 className="hero-heading">
            SkillSwap — Peer Skill Exchange Platform
          </h2>
          <p className="hero-desc">
            Book 1-on-1 mentoring sessions using credits, teach peers from your Mentor Desk to earn
            more, and track every credit transparently in your ledger.
          </p>
        </div>

        <div className="hero-roll-card">
          <div className="hero-roll-caption">College Roll Number</div>
          <div className="hero-roll-num tabular">{ROLL_NUMBER}</div>
          <div style={{ fontSize: '0.75rem', color: '#c4b5fd', marginTop: '4px' }}>
            Signed in as {activeMember.name}
          </div>
        </div>
      </section>

      <section className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Skill Offers</div>
            <div className="kpi-value tabular">{state.offers.length}</div>
            <div className="kpi-sub">Across {CATEGORIES.length} categories</div>
          </div>
          <div className="kpi-icon">
            <Layers size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Your Wallet Balance</div>
            <div className="kpi-value tabular" style={{ color: 'var(--emerald-400)' }}>
              {balance} Cr
            </div>
            <div className="kpi-sub">Starts at 10 Cr · Ledger verified</div>
          </div>
          <div className="kpi-icon">
            <Coins size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Bookings</div>
            <div className="kpi-value tabular">{activeBookingsCount} / 3</div>
            <div className="kpi-sub">Max 3 concurrent active</div>
          </div>
          <div className="kpi-icon">
            <CalendarCheck2 size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Open Slots (7 Days)</div>
            <div className="kpi-value tabular">{totalOpenSlots}</div>
            <div className="kpi-sub">1 learner per slot</div>
          </div>
          <div className="kpi-icon">
            <CalendarClock size={20} />
          </div>
        </div>
      </section>

      <section className="filter-bar" aria-label="Filter and sort marketplace offers">
        <div className="input-icon-wrap">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="control-input"
            placeholder="Search by skill title or mentor name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search skill offers"
          />
        </div>

        <select
          className="control-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="control-select"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          aria-label="Filter by level"
        >
          <option value="All">All Levels</option>
          {LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          className="control-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort offers"
        >
          <option value="rating-desc">Rating: High to Low</option>
          <option value="rating-asc">Rating: Low to High</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="slots-desc">Most Open Slots</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          disabled={!hasActiveFilters}
          onClick={() => {
            setSearchQuery('')
            setCategoryFilter('All')
            setLevelFilter('All')
            setSortBy('rating-desc')
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </section>

      <section>
        <div className="section-header">
          <div>
            <h3 className="section-title">
              Available Peer Mentorship ({filteredOffers.length})
            </h3>
            <p className="section-subtitle">
              Select any peer offer to view upcoming slots within 7 days and reserve your seat.
            </p>
          </div>
        </div>

        {filteredOffers.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              No skill offers match your search or filters.
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '6px' }}>
              Try clearing filters or publish a new offer from the Mentor Desk.
            </p>
          </div>
        ) : (
          <div className="offers-grid">
            {filteredOffers.map(({ offer, mentor, ratingStats, availableSlots }) => (
              <SkillOfferCard
                key={offer.id}
                offer={offer}
                mentor={mentor}
                ratingStats={ratingStats}
                availableSlots={availableSlots}
                isOwnOffer={offer.mentorId === activeMember.id}
                onSelectOffer={onSelectOffer}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
