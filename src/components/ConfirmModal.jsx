import React from 'react'
import { X, AlertTriangle } from 'lucide-react'

export default function ConfirmModal({
  title,
  message,
  detail,
  confirmLabel = 'Confirm',
  confirmVariant = 'btn-danger',
  onConfirm,
  onClose,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ maxWidth: '460px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(244, 63, 94, 0.14)',
                color: '#fda4af',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{title}</h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close confirmation"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>

        {detail && <div className="alert alert-info">{detail}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Keep As Is
          </button>
          <button type="button" className={`btn ${confirmVariant}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
