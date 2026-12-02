import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Toaster
      position="top-right"
      gutter={12}
      toastOptions={{
        duration: 4000,
        className: 'shrams-toast',
        style: {
          fontFamily: 'Inter, sans-serif',
          fontSize: '13px',
          fontWeight: 500,
          color: '#fffaf0',
          background: 'rgba(14,19,36,0.96)',
          border: '1px solid rgba(246,206,134,0.20)',
          borderRadius: '14px',
          padding: '12px 14px',
          boxShadow: '0 24px 60px -28px rgba(0,0,0,0.95), 0 0 34px -20px rgba(246,206,134,0.35)',
        },
        success: { iconTheme: { primary: '#f6ce86', secondary: '#1b1204' } },
        error: { iconTheme: { primary: '#fca5a5', secondary: '#1c0f10' } },
      }}
    />
    <App />
  </React.StrictMode>,
)
