
import React, { useEffect, useState } from 'react'
import { apiClient, APIError } from '../lib/api'
import type { ContentItem, ContentKind, ContentStatus } from '../types'

export default function AdminPanel() {
  const [items, setItems] = useState<ContentItem[]>([])
  const [token, setToken] = useState('changeme-admin-token')
  const [filterKind, setFilterKind] = useState<ContentKind | ''>('')
  const [filterStatus, setFilterStatus] = useState<ContentStatus | ''>('pending')
  const [selected, setSelected] = useState<ContentItem | null>(null)
  const [editText, setEditText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.adminListItems(
        filterKind || undefined,
        filterStatus || undefined,
        token
      )
      setItems(res)
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filterKind, filterStatus])

  const openItem = async (id: number) => {
    setError(null)
    try {
      const item = await apiClient.adminGetItem(id, token)
      setSelected(item)
      setEditText(item.edits || '')
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to load item')
    }
  }

  const saveItem = async () => {
    if (!selected) return
    setLoading(true)
    setError(null)
    try {
      const updated = await apiClient.adminUpdateItem(
        selected.id,
        {
          status: selected.status,
          edits: editText
        },
        token
      )
      setSelected(updated)
      await load()
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to save item')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Admin Panel</h2>
      <p style={{color: '#666', fontSize: '0.9rem', marginBottom: 16}}>Review and moderate AI-generated content</p>
      
      {error && (
        <div style={{
          padding: 12,
          marginBottom: 16,
          background: '#ffebee',
          border: '1px solid #ef5350',
          borderRadius: 8,
          color: '#c62828'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <div style={{display:'flex', gap:8, marginBottom:16, flexWrap: 'wrap', alignItems: 'center'}}>
        <input 
          value={token} 
          onChange={e=>setToken(e.target.value)} 
          placeholder="Admin token" 
          type="password"
          style={{
            width: 250, 
            padding: '8px 12px', 
            borderRadius: 6, 
            border: '1px solid #ddd'
          }}
        />
        <select 
          value={filterKind} 
          onChange={e=>setFilterKind(e.target.value as ContentKind | '')}
          style={{padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd'}}
        >
          <option value="">All kinds</option>
          <option value="news">News</option>
          <option value="research">Research</option>
          <option value="roadmap">Roadmap</option>
          <option value="quiz">Quiz</option>
        </select>
        <select 
          value={filterStatus} 
          onChange={e=>setFilterStatus(e.target.value as ContentStatus | '')}
          style={{padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd'}}
        >
          <option value="">All status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <button 
          onClick={load}
          disabled={loading}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: loading ? '#ccc' : '#4a90e2',
            color: 'white',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
        <div>
          <h3 style={{marginBottom: 12}}>Items ({items.length})</h3>
          {loading && items.length === 0 ? (
            <p style={{textAlign: 'center', color: '#666', padding: 24}}>Loading...</p>
          ) : items.length === 0 ? (
            <p style={{textAlign: 'center', color: '#666', padding: 24, background: '#f5f5f5', borderRadius: 8}}>
              No items found
            </p>
          ) : (
            <div style={{display:'grid', gap:12, maxHeight: '70vh', overflowY: 'auto'}}>
              {items.map(i=>(
                <div 
                  key={i.id} 
                  style={{
                    border:'1px solid #e0e0e0', 
                    borderRadius:8, 
                    padding:12,
                    background: selected?.id === i.id ? '#e3f2fd' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => openItem(i.id)}
                >
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom: 8}}>
                    <strong style={{flex: 1}}>{i.title || `${i.kind} #${i.id}`}</strong>
                    <span style={{
                      padding: '2px 6px',
                      borderRadius: 4,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      background: i.status === 'approved' ? '#c8e6c9' : i.status === 'rejected' ? '#ffcdd2' : '#fff9c4',
                      color: i.status === 'approved' ? '#2e7d32' : i.status === 'rejected' ? '#c62828' : '#f57f17'
                    }}>
                      {i.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{fontSize: '0.85rem', color: '#666'}}>
                    <span style={{padding: '2px 6px', background: '#f0f0f0', borderRadius: 4, marginRight: 8}}>
                      {i.kind}
                    </span>
                    {i.source_url && '🔗'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 style={{marginBottom: 12}}>Detail</h3>
          {selected ? (
            <div style={{border:'1px solid #e0e0e0', borderRadius:12, padding:16, background: 'white'}}>
              <div style={{display:'flex', gap:12, alignItems:'center', marginBottom: 16}}>
                <strong style={{flex: 1}}>#{selected.id} — {selected.title}</strong>
                <select 
                  value={selected.status} 
                  onChange={e=>setSelected({...selected, status: e.target.value as ContentStatus})}
                  style={{padding: '6px 10px', borderRadius: 6, border: '1px solid #ddd', fontWeight: 600}}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div style={{marginBottom: 16}}>
                <strong style={{fontSize: '0.9rem'}}>Kind:</strong> {selected.kind}
                {selected.source_url && (
                  <a 
                    href={selected.source_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{marginLeft: 12, color: '#4a90e2'}}
                  >
                    🔗 Source
                  </a>
                )}
              </div>
              
              <details style={{margin:'12px 0', padding: 12, background: '#f5f5f5', borderRadius: 8}}>
                <summary style={{cursor: 'pointer', fontWeight: 600}}>Generated JSON</summary>
                <pre style={{
                  whiteSpace:'pre-wrap',
                  marginTop: 8,
                  padding: 12,
                  background: 'white',
                  borderRadius: 6,
                  border: '1px solid #ddd',
                  fontSize: '0.85rem',
                  maxHeight: 300,
                  overflowY: 'auto'
                }}>
                  {selected.generated_json}
                </pre>
              </details>
              
              <div style={{marginTop: 16}}>
                <label style={{fontWeight: 600, display: 'block', marginBottom: 8}}>
                  Admin Edits / Notes
                </label>
                <textarea 
                  value={editText} 
                  onChange={e=>setEditText(e.target.value)} 
                  placeholder="Add any edits or notes here..."
                  style={{
                    width:'100%', 
                    height:120, 
                    padding: 10,
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    fontFamily: 'monospace',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
              
              <div style={{marginTop:16, display:'flex', gap:8}}>
                <button 
                  onClick={saveItem}
                  disabled={loading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 6,
                    border: 'none',
                    background: loading ? '#ccc' : '#4caf50',
                    color: 'white',
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={() => setSelected(null)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p style={{textAlign: 'center', color: '#666', padding: 48, background: '#f5f5f5', borderRadius: 8}}>
              Select an item from the list to view details
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
