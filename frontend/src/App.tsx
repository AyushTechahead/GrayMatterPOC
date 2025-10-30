
import React, { useState, useEffect } from 'react'
import { apiClient, APIError } from './lib/api'
import AdminPanel from './components/AdminPanel'
import type { ContentItem, SkillLevel, RoadmapData, QuizData } from './types'

type Tab = 'news' | 'research' | 'learn' | 'admin'

export default function App() {
  const [tab, setTab] = useState<Tab>('news')
  const [query, setQuery] = useState('AI updates')
  const [topic, setTopic] = useState('Transformers')
  const [skill, setSkill] = useState<SkillLevel>('Novice')
  const [news, setNews] = useState<ContentItem[]>([])
  const [research, setResearch] = useState<ContentItem[]>([])
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null)
  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trending, setTrending] = useState<string[]>([])

  // Load trending topics on mount
  useEffect(() => {
    apiClient.getTrending()
      .then(res => setTrending(res.trending))
      .catch(() => {}) // Silent fail for trending
  }, [])

  const runNews = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.searchNews({ query, skillLevel: skill })
      setNews(res)
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to fetch news')
    } finally {
      setLoading(false)
    }
  }

  const runResearch = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.searchResearch({ query, skillLevel: skill })
      setResearch(res)
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to fetch research')
    } finally {
      setLoading(false)
    }
  }

  const runRoadmap = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.learnRoadmap({ topic, skillLevel: skill })
      setRoadmap(JSON.parse(res.generated_json))
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to generate roadmap')
    } finally {
      setLoading(false)
    }
  }

  const runQuiz = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.learnQuiz({ topic, skillLevel: skill })
      setQuiz(JSON.parse(res.generated_json))
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to generate quiz')
    } finally {
      setLoading(false)
    }
  }

  const handleFeedback = async (itemId: number, kind: ContentItem['kind'], vote: -1 | 1) => {
    try {
      const res = await apiClient.submitFeedback({ itemId, kind, vote })
      console.log('Feedback recorded:', res.message)
      if (res.similar_content.length > 0) {
        console.log('Similar content:', res.similar_content)
      }
    } catch (err) {
      console.error('Failed to submit feedback:', err)
    }
  }

  return (
    <div style={{fontFamily:'Inter, system-ui, sans-serif', padding: 16, maxWidth: 1200, margin: '0 auto'}}>
      <h1 style={{marginBottom: 8}}>GreyMatter POC</h1>
      <p style={{color: '#666', fontSize: '0.9rem', marginBottom: 16}}>AI-powered learning and research assistant</p>
      
      <nav style={{display:'flex', gap:8, marginBottom:16}}>
        {(['news','research','learn','admin'] as Tab[]).map(t => (
          <button 
            key={t} 
            onClick={()=>{setTab(t); setError(null)}} 
            style={{
              padding:'10px 16px', 
              borderRadius:8, 
              border: tab===t ? '2px solid #4a90e2' : '1px solid #ddd', 
              background: tab===t?'#e3f2fd':'#fff',
              fontWeight: tab===t ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </nav>

      <div style={{display:'flex', gap:12, alignItems:'center', marginBottom:16, flexWrap: 'wrap'}}>
        <label style={{fontWeight: 500}}>Skill Level:</label>
        <select 
          value={skill} 
          onChange={e=>setSkill(e.target.value as SkillLevel)}
          style={{padding: '6px 12px', borderRadius: 6, border: '1px solid #ddd'}}
        >
          <option>Novice</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        
        {trending.length > 0 && (
          <div style={{marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center'}}>
            <span style={{fontSize: '0.85rem', color: '#666'}}>🔥 Trending:</span>
            {trending.slice(0, 3).map((t, i) => (
              <span 
                key={i} 
                style={{
                  fontSize: '0.8rem', 
                  padding: '4px 8px', 
                  background: '#f0f0f0', 
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setQuery(t)
                  setTopic(t)
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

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

      {loading && (
        <div style={{
          padding: 16, 
          textAlign: 'center',
          background: '#f5f5f5',
          borderRadius: 8,
          marginBottom: 16
        }}>
          <div style={{
            display: 'inline-block',
            width: 20,
            height: 20,
            border: '3px solid #4a90e2',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{marginTop: 8, color: '#666'}}>Loading...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {tab==='news' && (
        <section>
          <h2>AI News</h2>
          <div style={{display:'flex', gap:8, marginBottom: 16}}>
            <input 
              value={query} 
              onChange={e=>setQuery(e.target.value)} 
              placeholder="Search for AI news..." 
              style={{flex:1, padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd'}}
              onKeyPress={(e) => e.key === 'Enter' && runNews()}
            />
            <button 
              onClick={runNews}
              disabled={loading}
              style={{
                padding: '10px 24px', 
                borderRadius: 6, 
                border: 'none',
                background: loading ? '#ccc' : '#4a90e2',
                color: 'white',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          <div style={{marginTop:16, display:'grid', gap:16}}>
            {news.length === 0 && !loading && (
              <p style={{textAlign: 'center', color: '#666', padding: 24}}>
                Enter a query and click Search to find AI news
              </p>
            )}
            {news.map((n)=>(
              <article key={n.id} style={{border:'1px solid #e0e0e0', borderRadius:12, padding:16, background: '#fafafa'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8}}>
                  <h3 style={{margin: 0, flex: 1}}>{n.title}</h3>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background: n.status === 'approved' ? '#c8e6c9' : n.status === 'rejected' ? '#ffcdd2' : '#fff9c4',
                    color: n.status === 'approved' ? '#2e7d32' : n.status === 'rejected' ? '#c62828' : '#f57f17'
                  }}>
                    {n.status.toUpperCase()}
                  </span>
                </div>
                {n.source_url && (
                  <a href={n.source_url} target="_blank" rel="noopener noreferrer" style={{color: '#4a90e2', fontSize: '0.9rem'}}>
                    📰 View Source
                  </a>
                )}
                <pre style={{
                  whiteSpace:'pre-wrap', 
                  background: 'white', 
                  padding: 12, 
                  borderRadius: 6,
                  marginTop: 12,
                  fontSize: '0.9rem',
                  border: '1px solid #e0e0e0'
                }}>
                  {JSON.stringify(JSON.parse(n.generated_json), null, 2)}
                </pre>
                <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                  <button 
                    onClick={() => handleFeedback(n.id, n.kind, 1)}
                    style={{padding: '6px 12px', borderRadius: 6, border: '1px solid #4caf50', background: 'white', cursor: 'pointer'}}
                  >
                    👍 Helpful
                  </button>
                  <button 
                    onClick={() => handleFeedback(n.id, n.kind, -1)}
                    style={{padding: '6px 12px', borderRadius: 6, border: '1px solid #f44336', background: 'white', cursor: 'pointer'}}
                  >
                    👎 Not Helpful
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab==='research' && (
        <section>
          <h2>AI Research</h2>
          <div style={{display:'flex', gap:8, marginBottom: 16}}>
            <input 
              value={query} 
              onChange={e=>setQuery(e.target.value)} 
              placeholder="Search for research papers..." 
              style={{flex:1, padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd'}}
              onKeyPress={(e) => e.key === 'Enter' && runResearch()}
            />
            <button 
              onClick={runResearch}
              disabled={loading}
              style={{
                padding: '10px 24px', 
                borderRadius: 6, 
                border: 'none',
                background: loading ? '#ccc' : '#4a90e2',
                color: 'white',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          <div style={{marginTop:16, display:'grid', gap:16}}>
            {research.length === 0 && !loading && (
              <p style={{textAlign: 'center', color: '#666', padding: 24}}>
                Enter a query and click Search to find research papers
              </p>
            )}
            {research.map((n)=>(
              <article key={n.id} style={{border:'1px solid #e0e0e0', borderRadius:12, padding:16, background: '#fafafa'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8}}>
                  <h3 style={{margin: 0, flex: 1}}>{n.title}</h3>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background: n.status === 'approved' ? '#c8e6c9' : n.status === 'rejected' ? '#ffcdd2' : '#fff9c4',
                    color: n.status === 'approved' ? '#2e7d32' : n.status === 'rejected' ? '#c62828' : '#f57f17'
                  }}>
                    {n.status.toUpperCase()}
                  </span>
                </div>
                {n.source_url && (
                  <a href={n.source_url} target="_blank" rel="noopener noreferrer" style={{color: '#4a90e2', fontSize: '0.9rem'}}>
                    📄 View Paper
                  </a>
                )}
                <pre style={{
                  whiteSpace:'pre-wrap', 
                  background: 'white', 
                  padding: 12, 
                  borderRadius: 6,
                  marginTop: 12,
                  fontSize: '0.9rem',
                  border: '1px solid #e0e0e0'
                }}>
                  {JSON.stringify(JSON.parse(n.generated_json), null, 2)}
                </pre>
                <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                  <button 
                    onClick={() => handleFeedback(n.id, n.kind, 1)}
                    style={{padding: '6px 12px', borderRadius: 6, border: '1px solid #4caf50', background: 'white', cursor: 'pointer'}}
                  >
                    👍 Helpful
                  </button>
                  <button 
                    onClick={() => handleFeedback(n.id, n.kind, -1)}
                    style={{padding: '6px 12px', borderRadius: 6, border: '1px solid #f44336', background: 'white', cursor: 'pointer'}}
                  >
                    👎 Not Helpful
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab==='learn' && (
        <section>
          <h2>Learn</h2>
          <div style={{display:'flex', gap:8, marginBottom:16}}>
            <input 
              value={topic} 
              onChange={e=>setTopic(e.target.value)} 
              placeholder="Enter a topic to learn..." 
              style={{flex:1, padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd'}}
            />
            <button 
              onClick={runRoadmap}
              disabled={loading}
              style={{
                padding: '10px 20px', 
                borderRadius: 6, 
                border: 'none',
                background: loading ? '#ccc' : '#8e24aa',
                color: 'white',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              📋 Roadmap
            </button>
            <button 
              onClick={runQuiz}
              disabled={loading}
              style={{
                padding: '10px 20px', 
                borderRadius: 6, 
                border: 'none',
                background: loading ? '#ccc' : '#e65100',
                color: 'white',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              ❓ Quiz
            </button>
          </div>
          {!roadmap && !quiz && !loading && (
            <p style={{textAlign: 'center', color: '#666', padding: 24, background: '#f5f5f5', borderRadius: 8}}>
              Enter a topic and generate a learning roadmap or quiz
            </p>
          )}
          {roadmap && (
            <div style={{border:'1px solid #e0e0e0', borderRadius:12, padding:20, marginBottom:16, background: '#fafafa'}}>
              <h3 style={{marginTop: 0, color: '#8e24aa'}}>📋 Learning Roadmap: {topic}</h3>
              {roadmap.sections?.map((s, idx)=>(
                <div key={idx} style={{
                  marginBottom:16, 
                  padding: 16, 
                  background: 'white',
                  borderRadius: 8,
                  border: '1px solid #e0e0e0'
                }}>
                  <strong style={{fontSize: '1.1rem', color: '#333'}}>{s.title}</strong>
                  <ul style={{marginTop: 8}}>
                    {s.bullets?.map((b, i)=>(<li key={i} style={{marginBottom: 4}}>{b}</li>))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {quiz && (
            <div style={{border:'1px solid #e0e0e0', borderRadius:12, padding:20, background: '#fafafa'}}>
              <h3 style={{marginTop: 0, color: '#e65100'}}>❓ Quiz: {topic}</h3>
              <ol style={{paddingLeft: 20}}>
                {quiz.questions?.map((q, i)=>(
                  <li key={i} style={{
                    marginBottom:20, 
                    padding: 16,
                    background: 'white',
                    borderRadius: 8,
                    border: '1px solid #e0e0e0'
                  }}>
                    <div style={{fontWeight: 600, marginBottom: 8, fontSize: '1rem'}}>{q.q}</div>
                    <ul style={{listStyle: 'none', paddingLeft: 0}}>
                      {q.choices.map((c, j)=>(
                        <li key={j} style={{
                          padding: '8px 12px',
                          marginBottom: 4,
                          background: c === q.answer ? '#e8f5e9' : '#f5f5f5',
                          borderRadius: 6,
                          border: c === q.answer ? '2px solid #4caf50' : '1px solid #ddd'
                        }}>
                          {c} {c === q.answer && '✓'}
                        </li>
                      ))}
                    </ul>
                    <div style={{
                      marginTop: 12, 
                      padding: 12,
                      background: '#e3f2fd',
                      borderRadius: 6,
                      fontSize: '0.9rem'
                    }}>
                      <strong>Explanation:</strong> {q.explain}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {tab==='admin' && <AdminPanel />}
    </div>
  )
}
