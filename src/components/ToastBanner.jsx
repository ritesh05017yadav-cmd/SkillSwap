import React from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

export default function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null

  const isError = toast.type === 'error'
  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast-box ${isError ? 'error' : 'success'}`}>
        {isError ? (
          <AlertCircle size={18} color="#fb7185" style={{ flexShrink: 0, marginTop: '2px' }} />
        ) : (
          <CheckCircle2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: '2px' }} />
        )}
        <div style={{ flex: 1, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
          {toast.message}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '2px',
          }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  )
}
