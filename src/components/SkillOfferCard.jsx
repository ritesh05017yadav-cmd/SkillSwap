import React from 'react'
import { Clock, Star, Calendar, ArrowUpRight, Lock } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { formatDate, formatTime } from '../utils/formatters'

export default function SkillOfferCard({
  offer,
  mentor,
  ratingStats,
  availableSlots,
  isOwnOffer,
  onSelectOffer,
}) {
  const isFullyBooked = availableSlots.length === 0

  return (
    <article className={`offer-card ${isFullyBooked ? 'is-full' : ''}`}>
      <div className="offer-top-row">
        <span className="badge badge-category">{offer.category}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <StatusBadge status={offer.level} />
          {isOwnOffer && <StatusBadge status="Your Offer" />}
          {isFullyBooked && <StatusBadge status="Fully Booked" />}
        </div>
      </div>

      <div>
        <h3 className="offer-title">{offer.title}</h3>
        <p className="offer-desc" style={{ marginTop: '6px' }}>
          {offer.description}
        </p>
      </div>

      <div className="offer-mentor-row">
        <div className="offer-mentor-info">
          <div
            className="avatar-circle avatar-sm"
            style={{ background: mentor?.accent || '#7C3AED' }}
          >
            {mentor?.initials || 'M'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="offer-mentor-name">{mentor?.name || 'Unknown Mentor'}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {mentor?.role || 'Peer Mentor'}
            </div>
          </div>
        </div>
        <div className="offer-rating tabular" title="Average rating">
          <Star size={14} fill="currentColor" />
          <span>{ratingStats.count > 0 ? ratingStats.average.toFixed(1) : 'New'}</span>
          {ratingStats.count > 0 && (
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
              ({ratingStats.count})
            </span>
          )}
        </div>
      </div>

      <div className="offer-meta-row">
        <span className="offer-meta-item">
          <Clock size={14} color="var(--violet-500)" />
          <span>{offer.duration} mins</span>
        </span>
        <span className="offer-meta-item tabular">
          <Calendar size={14} color="var(--violet-500)" />
          <span>
            {availableSlots.length} {availableSlots.length === 1 ? 'slot' : 'slots'} open
          </span>
        </span>
      </div>

      {availableSlots.length > 0 ? (
        <div className="offer-slots-preview">
          {availableSlots.slice(0, 2).map((slot) => (
            <span key={slot.id} className="slot-chip tabular">
              {formatDate(slot.startTime)} · {formatTime(slot.startTime)}
            </span>
          ))}
          {availableSlots.length > 2 && (
            <span className="slot-chip">+{availableSlots.length - 2} more</span>
          )}
        </div>
      ) : (
        <div style={{ fontSize: '0.78rem', color: '#fda4af', fontWeight: 500 }}>
          No open future slots remaining right now.
        </div>
      )}

      <div className="offer-footer">
        <div className="offer-price tabular">
          <span className="offer-price-num">{offer.cost}</span>
          <span className="offer-price-unit">
            credit{offer.cost === 1 ? '' : 's'}
          </span>
        </div>

        {isOwnOffer ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onSelectOffer(offer)}
            title="Self-booking is prevented"
          >
            <Lock size={14} />
            Own Offer
          </button>
        ) : isFullyBooked ? (
          <button type="button" className="btn btn-secondary btn-sm" disabled>
            Fully Booked
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onSelectOffer(offer)}
          >
            Select Slot
            <ArrowUpRight size={15} />
          </button>
        )}
      </div>
    </article>
  )
}
