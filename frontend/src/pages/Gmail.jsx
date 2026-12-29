import { useState, useEffect, useCallback } from 'react'
import {
  getGmailStatus,
  connectGmail,
  syncGmail,
  disconnectGmail,
  resetGmailImports
} from '../services/api'

function Gmail({ token }) {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('status') === 'error'
      ? params.get('message') || 'Gmail connection failed.'
      : ''
  })
  const [notice, setNotice] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('status') === 'connected'
      ? 'Gmail connected successfully. You can sync now.'
      : ''
  })

  const loadStatus = useCallback(async () => {
    try {
      setStatus(await getGmailStatus(token))
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  useEffect(() => {
    ;(async () => {
      await loadStatus()
      setLoading(false)
    })()
  }, [loadStatus])

  async function handleConnect() {
    setError('')
    try {
      const data = await connectGmail(token)
      if (data && data.authUrl) {
        window.location.href = data.authUrl
      } else {
        setError('Could not start Gmail connection.')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSync() {
    setError('')
    setResult(null)
    setSyncing(true)
    try {
      const data = await syncGmail(token)
      setResult(data)
      await loadStatus()
    } catch (err) {
      setError(err.message)
    } finally {
      setSyncing(false)
    }
  }

  async function handleDisconnect() {
    if (!window.confirm('Disconnect Gmail and remove imported emails?')) return
    setError('')
    try {
      await disconnectGmail(token)
      setStatus({ connected: false, lastSyncAt: null })
      setResult(null)
      setNotice('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleReset() {
    if (!window.confirm('Clear Gmail import history? This lets you re-import the same emails as new transactions.')) return
    setError('')
    setResetting(true)
    try {
      await resetGmailImports(token)
      setResult(null)
      setNotice('Import history cleared. Click Sync now to re-import emails.')
    } catch (err) {
      setError(err.message)
    } finally {
      setResetting(false)
    }
  }

  function formatDate(value) {
    if (!value) return 'Never'
    return new Date(value).toLocaleString()
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Gmail</h1>
          <p className="text-gray-600 mt-1 dark:text-gray-400">
            Read transaction emails and add them to your account automatically.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex justify-between items-start dark:bg-red-900/30 dark:border-red-700 dark:text-red-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-sm font-medium underline"
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        {notice && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex justify-between items-start dark:bg-green-900/30 dark:border-green-700 dark:text-green-200">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="text-sm font-medium underline"
              aria-label="Dismiss notice"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow border border-gray-100 p-6 mb-6 dark:bg-gray-800 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  status?.connected ? 'bg-green-500' : 'bg-gray-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {loading ? 'Checking Gmail...' : status?.connected ? 'Gmail connected' : 'Gmail not connected'}
                </h2>
                <p className="text-sm text-gray-600 mt-1 dark:text-gray-400">
                  {status?.connected
                    ? `Last synced ${formatDate(status.lastSyncAt)}`
                    : 'Connect your Google account to start importing transactions.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {status?.connected ? (
                <>
                  <button
                    type="button"
                    onClick={handleSync}
                    disabled={syncing}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium disabled:opacity-60"
                  >
                    {syncing ? 'Syncing...' : 'Sync now'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={resetting}
                    className="px-5 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm font-medium dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-60"
                  >
                    {resetting ? 'Resetting...' : 'Reset import history'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="px-5 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-medium dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30"
                  >
                    Disconnect
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleConnect}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                >
                  Connect Gmail
                </button>
              )}
            </div>
          </div>
        </div>

        {result && (
          <div className="bg-white rounded-xl shadow border border-gray-100 p-6 mb-6 dark:bg-gray-800 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Sync result</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Scanned</p>
                <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">{result.scanned}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Added</p>
                <p className="text-xl font-semibold text-green-600 dark:text-green-400">{result.added}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Skipped</p>
                <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">{result.skipped}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Duplicates</p>
                <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">{result.duplicates}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Errors</p>
                <p className="text-xl font-semibold text-red-600 dark:text-red-400">{result.errors}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4 dark:text-gray-400">
              Emails are matched by Gmail message ID, so re-syncing will not create duplicates.
            </p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow border border-gray-100 p-6 dark:bg-gray-800 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">How it works</h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li>
              Only emails containing a purchase, payment, refund, salary, or similar amount are imported
              as expenses or income.
            </li>
            <li>
              Emails are matched by Gmail message ID, so re-syncing will not create duplicates.
            </li>
            <li>
              The app uses the <code>gmail.readonly</code> scope and can only read messages; it cannot send, delete, or modify anything.
            </li>
            <li>
              On serverless hosts the automatic background sync may not run reliably — use{" "}
              <strong>Sync now</strong> for manual imports.
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Gmail