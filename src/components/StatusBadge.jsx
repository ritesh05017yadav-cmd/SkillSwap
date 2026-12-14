import React from 'react'

export default function StatusBadge({ status }) {
  const map = {
    Booked: 'badge badge-booked',
    Completed: 'badge badge-completed',
    Cancelled: 'badge badge-cancelled',
    Beginner: 'badge badge-beginner',
    Intermediate: 'badge badge-intermediate',
    Advanced: 'badge badge-advanced',
    'Fully Booked': 'badge badge-full',
    'Your Offer': 'badge badge-own',
  }
  const className = map[status] || 'badge badge-category'
  return <span className={className}>{status}</span>
}
