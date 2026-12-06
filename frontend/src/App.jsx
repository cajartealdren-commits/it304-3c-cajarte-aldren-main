import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import LoginPage from './components/LoginPage.jsx'

const isStaging = window.location.hostname.includes('-dev.')

const CATEGORIES = [
  'Pottery',
  'Sculpture',
  'Textiles',
  'Painting',
  'Historical Document',
  'Jewelry',
  'Musical Instrument',
  'Weaponry',
  'Fossil',
  'Other',
]

const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Needs Restoration']

const EMPTY_FORM = {
  accession_no: '',
  title: '',
  category: 'Pottery',
  origin: '',
  era: '',
  gallery_location: '',
  condition_status: 'Good',
  acquisition_year: '',
  description: '',
  image_path: '',
}

function conditionBadgeClass(status) {
  switch (status) {
    case 'Excellent':
      return 'badge badge-excellent'
    case 'Good':
      return 'badge badge-good'
    case 'Fair':
      return 'badge badge-fair'
    case 'Needs Restoration':
      return 'badge badge-restoration'
    default:
      return 'badge'
  }
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [artifacts, setArtifacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [conditionFilter, setConditionFilter] = useState('All')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formError, setFormError] = useState('')

  const [viewing, setViewing] = useState(null)

  async function loadArtifacts() {
    try {
      setLoading(true)
      setError('')
      const rows = await api.get('artifacts.php')
      setArtifacts(rows)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await api.get('auth.php')
        if (res.user) {
          setUser(res.user)
          await loadArtifacts()
        }
      } catch {
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }
    checkSession()
  }, [])

  async function handleLogin(cleanUser, rawPassword) {
    const res = await api.post('auth.php', { username: cleanUser, password: rawPassword })
    setUser(res.user)
    await loadArtifacts()
  }

  async function handleLogout() {
    try {
      await api.del('auth.php')
    } finally {
      setUser(null)
      setArtifacts([])
      setViewing(null)
      setFormOpen(false)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return artifacts.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false
      if (conditionFilter !== 'All' && item.condition_status !== conditionFilter) return false
      if (!q) return true
      return [
        item.accession_no,
        item.title,
        item.category,
        item.origin,
        item.era,
        item.gallery_location,
        item.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [artifacts, search, categoryFilter, conditionFilter])

  const stats = useMemo(() => {
    const categories = new Set(artifacts.map((a) => a.category)).size
    const goodOrBetter = artifacts.filter(
      (a) => a.condition_status === 'Excellent' || a.condition_status === 'Good'
    ).length
    const needsRestoration = artifacts.filter(
      (a) => a.condition_status === 'Needs Restoration'
    ).length
    return {
      total: artifacts.length,
      categories,
      goodOrBetter,
      needsRestoration,
    }
  }, [artifacts])

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(item) {
    setEditingId(item.id)
    setForm({
      accession_no: item.accession_no || '',
      title: item.title || '',
      category: item.category || 'Pottery',
      origin: item.origin || '',
      era: item.era || '',
      gallery_location: item.gallery_location || '',
      condition_status: item.condition_status || 'Good',
      acquisition_year: item.acquisition_year ?? '',
      description: item.description || '',
      image_path: item.image_path || '',
    })
    setFormError('')
    setFormOpen(true)
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    setFormError('')
    try {
      const fd = new FormData()
      fd.append('image', file)
      const res = await api.upload('upload.php', fd)
      updateField('image_path', res.image_path)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setUploadingImage(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.accession_no.trim() || !form.title.trim()) {
      setFormError('Accession number and title are required.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        ...form,
        acquisition_year: form.acquisition_year === '' ? null : Number(form.acquisition_year),
      }
      if (editingId) {
        await api.put(`artifacts.php?id=${editingId}`, payload)
      } else {
        await api.post('artifacts.php', payload)
      }
      setFormOpen(false)
      await loadArtifacts()
    } catch (e) {
      setFormError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.title}" (${item.accession_no}) from the catalog?`)) return
    try {
      setError('')
      await api.del(`artifacts.php?id=${item.id}`)
      if (viewing?.id === item.id) setViewing(null)
      await loadArtifacts()
    } catch (e) {
      setError(e.message)
    }
  }

  if (authLoading) {
    return (
      <main className="login-page">
        <p style={{ color: '#9ca3af' }}>Checking session...</p>
      </main>
    )
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={handleLogin}
        isStaging={isStaging}
        brandName="MuseoTanaw"
        tagline="Museum Collection Catalog"
        subTagline="Preserving heritage, illuminating every artifact."
      />
    )
  }

  const isCurator = user?.role === 'Curator'
  const hasFilters = search !== '' || categoryFilter !== 'All' || conditionFilter !== 'All'

  return (
    <main className="wrap">
      {isStaging && (
        <div className="staging">
          STAGING: this is your dev branch, not the released version
        </div>
      )}

      <header className="topbar">
        <div>
          <p className="eyebrow">IT304 Final Project</p>
          <h1>Museum Collection Catalog</h1>
          <p className="muted">
            {isCurator
              ? 'Manage cataloged museum artifacts, provenance, gallery placement, and condition records.'
              : 'Browse cataloged museum artifacts, provenance, gallery placement, and condition records (View Only).'}
          </p>
        </div>
        <div className="topbar-actions">
          <span className="user-pill">
            {user.full_name} ({user.role})
          </span>
          {isCurator && <button onClick={openCreate}>+ Add Artifact</button>}
          <button type="button" className="ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="stats" aria-label="Collection summary">
        <div className="stat-card">
          <div className="stat-label">Total Artifacts</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Categories</div>
          <div className="stat-value">{stats.categories}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Excellent / Good</div>
          <div className="stat-value">{stats.goodOrBetter}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Needs Restoration</div>
          <div className="stat-value warn">{stats.needsRestoration}</div>
        </div>
      </section>

      <section className="toolbar" aria-label="Search and filter">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by accession no., title, origin, or gallery..."
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value)}
          aria-label="Filter by condition"
        >
          <option value="All">All Conditions</option>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            type="button"
            className="ghost"
            onClick={() => {
              setSearch('')
              setCategoryFilter('All')
              setConditionFilter('All')
            }}
          >
            Clear
          </button>
        )}
      </section>

      {error && <div className="error-banner">{error}</div>}

      <div className="table-wrap">
        {loading ? (
          <div className="empty">Loading collection catalog...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            {artifacts.length === 0
              ? 'No artifacts cataloged yet. Click "+ Add Artifact" to create the first record.'
              : 'No artifacts match your search or filters.'}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Accession No.</th>
                <th>Artifact</th>
                <th>Category</th>
                <th>Origin</th>
                <th>Gallery</th>
                <th>Condition</th>
                <th>Acquired</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="code-pill">{item.accession_no}</span>
                  </td>
                  <td>
                    <div className="artifact-cell">
                      {item.image_path ? (
                        <img
                          src={`/api/${item.image_path}`}
                          alt={item.title}
                          className="artifact-thumb"
                        />
                      ) : (
                        <div className="artifact-thumb placeholder" aria-hidden="true">
                          No img
                        </div>
                      )}
                      <div>
                        <button
                          type="button"
                          className="title-btn"
                          onClick={() => setViewing(item)}
                        >
                          {item.title}
                        </button>
                        {item.era && <div className="sub-text">{item.era}</div>}
                      </div>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.origin || '—'}</td>
                  <td>{item.gallery_location || '—'}</td>
                  <td>
                    <span className={conditionBadgeClass(item.condition_status)}>
                      {item.condition_status}
                    </span>
                  </td>
                  <td>{item.acquisition_year || '—'}</td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="ghost sm"
                        onClick={() => setViewing(item)}
                      >
                        View
                      </button>
                      {isCurator && (
                        <>
                          <button
                            type="button"
                            className="ghost sm"
                            onClick={() => openEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger sm"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formOpen && (
        <div className="modal-backdrop" onClick={() => !saving && setFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Artifact' : 'Add New Artifact'}</h2>
              <button
                type="button"
                className="ghost sm"
                onClick={() => setFormOpen(false)}
                disabled={saving}
              >
                Close
              </button>
            </div>
            <form className="modal-body" onSubmit={handleSubmit}>
              {formError && <div className="error-banner">{formError}</div>}
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="accession_no">Accession No. *</label>
                  <input
                    id="accession_no"
                    value={form.accession_no}
                    onChange={(e) => updateField('accession_no', e.target.value)}
                    placeholder="e.g. MUS-2026-007"
                    maxLength={50}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="category">Category *</label>
                  <select
                    id="category"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="title">Artifact Title *</label>
                  <input
                    id="title"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g. Pre-Colonial Terracotta Vessel"
                    maxLength={200}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="origin">Origin / Provenance</label>
                  <input
                    id="origin"
                    value={form.origin}
                    onChange={(e) => updateField('origin', e.target.value)}
                    placeholder="e.g. Cebu, Philippines"
                    maxLength={150}
                  />
                </div>
                <div className="field">
                  <label htmlFor="era">Era / Period</label>
                  <input
                    id="era"
                    value={form.era}
                    onChange={(e) => updateField('era', e.target.value)}
                    placeholder="e.g. 16th Century"
                    maxLength={100}
                  />
                </div>
                <div className="field">
                  <label htmlFor="gallery_location">Gallery Location</label>
                  <input
                    id="gallery_location"
                    value={form.gallery_location}
                    onChange={(e) => updateField('gallery_location', e.target.value)}
                    placeholder="e.g. Gallery A - Hall 1"
                    maxLength={120}
                  />
                </div>
                <div className="field">
                  <label htmlFor="condition_status">Condition Status</label>
                  <select
                    id="condition_status"
                    value={form.condition_status}
                    onChange={(e) => updateField('condition_status', e.target.value)}
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="acquisition_year">Acquisition Year</label>
                  <input
                    id="acquisition_year"
                    type="number"
                    min={1000}
                    max={new Date().getFullYear() + 1}
                    value={form.acquisition_year}
                    onChange={(e) => updateField('acquisition_year', e.target.value)}
                    placeholder="e.g. 2024"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="description">Description / Curatorial Notes</label>
                  <textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Historical background, materials, dimensions, or conservation notes..."
                  />
                </div>
                <div className="field full">
                  <label htmlFor="artifact_image">Artifact Image (JPG, PNG, WEBP, GIF — max 5 MB)</label>
                  <div className="upload-box">
                    <input
                      id="artifact_image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageUpload}
                      disabled={uploadingImage || saving}
                    />
                    {uploadingImage && <span className="sub-text">Uploading image to server...</span>}
                    {form.image_path && (
                      <div className="upload-preview-row">
                        <img
                          src={`/api/${form.image_path}`}
                          alt="Artifact preview"
                          className="upload-preview-img"
                        />
                        <button
                          type="button"
                          className="ghost sm"
                          onClick={() => updateField('image_path', '')}
                          disabled={saving || uploadingImage}
                        >
                          Remove Image
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setFormOpen(false)}
                  disabled={saving || uploadingImage}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving || uploadingImage}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Artifact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewing && (
        <div className="modal-backdrop" onClick={() => setViewing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewing.title}</h2>
              <button
                type="button"
                className="ghost sm"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
            </div>
            <div className="modal-body">
              {viewing.image_path && (
                <div className="detail-image-wrap">
                  <img
                    src={`/api/${viewing.image_path}`}
                    alt={viewing.title}
                    className="detail-image"
                  />
                </div>
              )}
              <div className="detail-grid">
                <div className="detail-item">
                  <div className="label">Accession No.</div>
                  <div className="val">
                    <span className="code-pill">{viewing.accession_no}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="label">Condition</div>
                  <div className="val">
                    <span className={conditionBadgeClass(viewing.condition_status)}>
                      {viewing.condition_status}
                    </span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="label">Category</div>
                  <div className="val">{viewing.category}</div>
                </div>
                <div className="detail-item">
                  <div className="label">Acquisition Year</div>
                  <div className="val">{viewing.acquisition_year || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="label">Origin / Provenance</div>
                  <div className="val">{viewing.origin || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="label">Era / Period</div>
                  <div className="val">{viewing.era || '—'}</div>
                </div>
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <div className="label">Gallery Location</div>
                  <div className="val">{viewing.gallery_location || '—'}</div>
                </div>
              </div>
              <div className="detail-item">
                <div className="label">Description / Curatorial Notes</div>
                <div className="detail-desc">
                  {viewing.description || 'No description provided.'}
                </div>
              </div>
              <div className="modal-footer">
                {isCurator ? (
                  <>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDelete(viewing)}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const item = viewing
                        setViewing(null)
                        openEdit(item)
                      }}
                    >
                      Edit Artifact
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setViewing(null)}
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
