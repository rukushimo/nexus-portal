import { useState, useEffect } from 'react'
import API from '../api/axios'

function Projects() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await API.get('/projects')
        setProjects(response.data)
      } catch (err) {
        setError('Failed to load projects.')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div style={{ color: '#888', fontSize: '14px' }}>Loading projects...</div>
  )

  if (error) return (
    <div style={{ color: '#e53e3e', fontSize: '14px' }}>{error}</div>
  )

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>
        Projects
      </h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Track progress across all your active engagements.
      </p>

      <input
        type="text"
        placeholder="Search projects..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{
          padding: '10px 14px',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          fontSize: '14px',
          width: '300px',
          marginBottom: '20px',
          outline: 'none'
        }}
      />

      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 1 }}>
          {filtered.map(project => (
            <ProjectCard
              key={project._id}
              project={project}
              isSelected={selectedProject?._id === project._id}
              onClick={() => setSelectedProject(project)}
            />
          ))}

          {filtered.length === 0 && (
            <div style={{ color: '#aaa', fontSize: '14px', padding: '20px' }}>
              No projects match your search.
            </div>
          )}
        </div>

        {selectedProject && (
          <DetailPanel
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </div>
    </div>
  )
}

function ProjectCard({ project, isSelected, onClick }) {
  const statusColors = {
    'In Progress': { bg: '#eef1fd', text: '#2d5be3' },
    'Review': { bg: '#fef3e2', text: '#d97706' },
    'Planning': { bg: '#f3f4f6', text: '#6b7280' },
    'Completed': { bg: '#f0fdf4', text: '#16a34a' },
  }
  const colors = statusColors[project.status] || statusColors['Planning']

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: 'white',
        border: `1px solid ${isSelected ? '#2d5be3' : '#e5e7eb'}`,
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '14px',
        cursor: 'pointer',
        transition: 'border-color 0.2s'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '15px', fontWeight: '500' }}>{project.name}</span>
        <span style={{
          fontSize: '11px',
          padding: '3px 8px',
          borderRadius: '20px',
          backgroundColor: colors.bg,
          color: colors.text,
          fontWeight: '500'
        }}>
          {project.status}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#888', marginBottom: '12px', flexWrap: 'wrap' }}>
        {project.assignedStaff && (
          <span>👤 {project.assignedStaff.name}</span>
        )}
        <span>📅 Due {project.dueDate}</span>
        <span>💰 {project.budget}</span>
        {project.tags.map(tag => (
          <span key={tag} style={{
            backgroundColor: '#f3f4f6',
            padding: '2px 8px',
            borderRadius: '4px',
            color: '#555'
          }}>
            {tag}
          </span>
        ))}
      </div>

      <div style={{ backgroundColor: '#f3f4f6', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${project.progress}%`,
          backgroundColor: project.progress >= 80 ? '#16a34a' : '#2d5be3',
          borderRadius: '4px'
        }} />
      </div>
      <div style={{ fontSize: '11px', color: '#aaa', marginTop: '4px' }}>
        {project.progress}% complete
      </div>
    </div>
  )
}

function DetailPanel({ project, onClose }) {
  return (
    <div style={{
      width: '320px',
      backgroundColor: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
      padding: '20px',
      alignSelf: 'flex-start',
      position: 'sticky',
      top: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontWeight: '600', fontSize: '14px' }}>Project Details</span>
        <span
          onClick={onClose}
          style={{ cursor: 'pointer', color: '#aaa', fontSize: '18px' }}
        >
          ✕
        </span>
      </div>

      <div style={{ fontWeight: '500', fontSize: '15px', marginBottom: '8px' }}>
        {project.name}
      </div>

      <div style={{ fontSize: '13px', color: '#666', marginBottom: '20px', lineHeight: '1.5' }}>
        {project.description}
      </div>

      <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '12px', color: '#444' }}>
        Milestones
      </div>

      {project.milestones.map((milestone, index) => (
        <div key={index} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '10px'
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: milestone.done ? '#16a34a' : '#f3f4f6',
            border: `2px solid ${milestone.done ? '#16a34a' : '#d1d5db'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontSize: '11px',
            color: 'white'
          }}>
            {milestone.done ? '✓' : ''}
          </div>
          <span style={{
            fontSize: '13px',
            color: milestone.done ? '#16a34a' : '#444',
            textDecoration: milestone.done ? 'line-through' : 'none'
          }}>
            {milestone.title}
          </span>
        </div>
      ))}

      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
          <span style={{ color: '#888' }}>Budget</span>
          <span style={{ fontWeight: '500' }}>{project.budget}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span style={{ color: '#888' }}>Due Date</span>
          <span style={{ fontWeight: '500' }}>{project.dueDate}</span>
        </div>
      </div>
    </div>
  )
}

export default Projects