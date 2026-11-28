import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  Globe,
  LayoutDashboard,
  Link2,
  LogOut,
  Plus,
  Save,
  Search,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || (
  typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')
    ? 'https://applyflow-api-yiet.onrender.com/api/v1'
    : 'http://localhost:8080/api/v1'
);

type Dashboard = { totalApplications: number; last7Days: number; last30Days: number; byStatus: Record<string, number>; upcomingInterviews: number; pendingFollowUps: number; overdueFollowUps: number; interviewRate: number; offerRate: number };
type Application = { id: string; companyName: string; jobTitle: string; status: string; priority: string; source: string; appliedDate: string; jobType: string; workMode: string };
type ApplicationForm = { companyName: string; jobTitle: string; source: string; jobType: string; workMode: string; appliedDate: string; priority: string; status: string };
type FollowUp = { id: string; applicationId?: string; dueDate: string; type: string; notes?: string; completed: boolean };
type Interview = { id: string; applicationId?: string; scheduledAt: string; roundName: string; type: string; meetingLink?: string; cancelled: boolean };
type Notification = { id: string; message: string; createdAt: string; readAt?: string };
type HistoryItem = { id: string; previousStatus?: string; newStatus: string; note?: string; changedAt: string };
type Profile = {
  id?: string;
  userId: string;
  name: string;
  email: string;
  headline?: string;
  phone?: string;
  location?: string;
  bio?: string;
  targetRole?: string;
  targetSalary?: string;
  experienceYears?: number;
  skills?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  preferredWorkMode?: string;
  updatedAt?: string;
};

async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('applyflow_token');
  console.log(`[ApplyFlow API Request] ${options.method || 'GET'} ${API + path}`);
  try {
    const response = await fetch(API + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    if (response.status === 401) {
      localStorage.removeItem('applyflow_token');
      throw new Error('SESSION_EXPIRED');
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.message || `Request failed with status ${response.status}`);
    }
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.error(`[ApplyFlow API Error] ${path}:`, err);
    throw err;
  }
}

const emptyForm = (): ApplicationForm => ({ companyName: '', jobTitle: '', source: 'COMPANY_WEBSITE', jobType: 'FULL_TIME', workMode: 'HYBRID', appliedDate: new Date().toISOString().slice(0, 10), priority: 'MEDIUM', status: 'APPLIED' });
const label = (value: string) => value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter: string) => letter.toUpperCase());

function App() {
  const [logged, setLogged] = useState(Boolean(localStorage.getItem('applyflow_token')));
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null); const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState<ApplicationForm>(emptyForm); const [saving, setSaving] = useState(false); const [section, setSection] = useState('Overview');
  const [followUps, setFollowUps] = useState<FollowUp[]>([]); const [interviews, setInterviews] = useState<Interview[]>([]); const [notifications, setNotifications] = useState<Notification[]>([]); const [history, setHistory] = useState<HistoryItem[]>([]); const [editingId, setEditingId] = useState<string | null>(null);
  const [followUpForm, setFollowUpForm] = useState({ dueDate: new Date().toISOString().slice(0, 10), type: 'EMAIL', notes: '', applicationId: '' });
  const [interviewForm, setInterviewForm] = useState({ scheduledAt: '', roundName: '', type: 'VIDEO', meetingLink: '', notes: '', applicationId: '' });

  async function loadDashboard() {
    setLoading(true);
    try {
      const [nextDashboard, applicationPage, nextProfile] = await Promise.all([
        api('/dashboard'),
        api('/applications?size=8'),
        api('/profile').catch(() => null),
      ]);
      setDashboard(nextDashboard);
      setApplications(applicationPage.content);
      if (nextProfile) {
        setProfile(nextProfile);
        try { localStorage.setItem('applyflow_profile', JSON.stringify(nextProfile)); } catch (_) {}
      } else {
        try {
          const cached = localStorage.getItem('applyflow_profile');
          if (cached) setProfile(JSON.parse(cached));
        } catch (_) {}
      }

      const [nextFollowUps, nextInterviews, nextNotifications] = await Promise.all([
        api('/follow-ups'),
        api('/interviews'),
        api('/notifications'),
      ]);
      setFollowUps(nextFollowUps);
      setInterviews(nextInterviews);
      setNotifications(nextNotifications);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (logged) {
      loadDashboard().catch((reason: Error) => {
        console.error('[ApplyFlow Dashboard Load Error]:', reason);
        if (reason.message === 'SESSION_EXPIRED') {
          setError('Session expired or unauthorized. Please sign in again.');
          setLogged(false);
        } else {
          setError(reason.message);
        }
      });
    }
  }, [logged]);

  async function submitAuth(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !password || (register && !trimmedName)) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setAuthLoading(true);
    try {
      const response = await api(register ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: JSON.stringify(register ? { name: trimmedName, email: trimmedEmail, password } : { email: trimmedEmail, password }),
      });
      console.log('[ApplyFlow Auth Success]', response);
      localStorage.setItem('applyflow_token', response.token);

      const savedProfile = localStorage.getItem('applyflow_profile');
      if (!savedProfile) {
        const initProfile: Profile = {
          userId: response.userId || 'current',
          name: response.name || (register ? trimmedName : 'Candidate'),
          email: response.email || trimmedEmail,
          preferredWorkMode: 'HYBRID',
        };
        localStorage.setItem('applyflow_profile', JSON.stringify(initProfile));
        setProfile(initProfile);
      }

      setLogged(true);
    } catch (reason: any) {
      console.error('[ApplyFlow Auth Error]:', reason);
      if (reason.message === 'Failed to fetch' || reason.name === 'TypeError') {
        setError(`Cannot reach backend server (${API}). If you are running locally, make sure Spring Boot is running on port 8080.`);
      } else {
        setError(reason.message || 'Authentication failed. Please verify your credentials.');
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function addApplication(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError('');
    try { await api(editingId ? `/applications/${editingId}` : '/applications', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(form) }); setForm(emptyForm()); setEditingId(null); setShowForm(false); await loadDashboard(); }
    catch (reason) { setError((reason as Error).message); } finally { setSaving(false); }
  }
  function editApplication(application: Application) { setForm({ companyName: application.companyName, jobTitle: application.jobTitle, source: application.source, jobType: application.jobType, workMode: application.workMode, appliedDate: application.appliedDate, priority: application.priority, status: application.status }); setEditingId(application.id); setShowForm(true); setSection('Applications'); }
  async function deleteApplication(id: string) { if (!window.confirm('Delete this application and its related history?')) return; try { await api(`/applications/${id}`, { method: 'DELETE' }); await loadDashboard(); } catch (reason) { setError((reason as Error).message); } }
  async function viewHistory(id: string) { try { setHistory(await api(`/applications/${id}/history`)); } catch (reason) { setError((reason as Error).message); } }
  async function exportApplications() {
    try { const response = await fetch(`${API}/applications/export`, { headers: { Authorization: `Bearer ${localStorage.getItem('applyflow_token')}` } }); if (!response.ok) throw new Error('Export failed'); const blob = await response.blob(); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'applyflow-applications.csv'; link.click(); URL.revokeObjectURL(url); }
    catch (reason) { setError((reason as Error).message); }
  }
  async function readNotification(id: string) { try { await api(`/notifications/${id}/read`, { method: 'PATCH' }); setNotifications(await api('/notifications')); } catch (reason) { setError((reason as Error).message); } }
  async function addFollowUp(event: React.FormEvent) { event.preventDefault(); setSaving(true); try { await api('/follow-ups', { method: 'POST', body: JSON.stringify({ ...followUpForm, applicationId: followUpForm.applicationId || null }) }); setFollowUps(await api('/follow-ups')); setFollowUpForm({ ...followUpForm, notes: '', applicationId: '' }); } catch (reason) { setError((reason as Error).message); } finally { setSaving(false); } }
  async function completeFollowUp(id: string) { try { await api(`/follow-ups/${id}/complete`, { method: 'PATCH' }); setFollowUps(await api('/follow-ups')); await loadDashboard(); } catch (reason) { setError((reason as Error).message); } }
  async function addInterview(event: React.FormEvent) { event.preventDefault(); setSaving(true); try { await api('/interviews', { method: 'POST', body: JSON.stringify({ ...interviewForm, scheduledAt: new Date(interviewForm.scheduledAt).toISOString(), applicationId: interviewForm.applicationId || null }) }); setInterviews(await api('/interviews')); setInterviewForm({ ...interviewForm, scheduledAt: '', roundName: '', meetingLink: '', notes: '', applicationId: '' }); await loadDashboard(); } catch (reason) { setError((reason as Error).message); } finally { setSaving(false); } }
  async function cancelInterview(id: string) { try { await api(`/interviews/${id}/cancel`, { method: 'PATCH' }); setInterviews(await api('/interviews')); await loadDashboard(); } catch (reason) { setError((reason as Error).message); } }

  async function saveProfile(data: Partial<Profile>) {
    setProfileSaving(true);
    setError('');
    setProfileSuccess('');
    try {
      const res = await api('/profile', { method: 'PUT', body: JSON.stringify(data) });
      setProfile(res);
      try { localStorage.setItem('applyflow_profile', JSON.stringify(res)); } catch (_) {}
      setProfileSuccess('Profile saved successfully to your database!');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (reason: any) {
      console.error('[ApplyFlow Profile Save Error]:', reason);
      setError(reason.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  }

  if (!logged) {
    return (
      <main className="auth">
        <section className="auth-card">
          <div className="brand">
            <span>AF</span>
            <strong>ApplyFlow</strong>
          </div>
          <div className="auth-kicker">YOUR CAREER COMMAND CENTER</div>
          <h1>{register ? 'Create your workspace' : 'Welcome back'}</h1>
          <p className="muted">
            {register ? 'Organize every opportunity in one calm workspace.' : 'Keep your job search moving with clarity.'}
          </p>
          <form onSubmit={submitAuth}>
            {register && (
              <label>
                Name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@domain.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                required
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button disabled={authLoading}>
              {authLoading ? (register ? 'Creating account…' : 'Signing in…') : (register ? 'Create account' : 'Sign in')}{' '}
              <ChevronRight size={16} />
            </button>
          </form>
          <button
            type="button"
            className="link"
            onClick={() => {
              setRegister(!register);
              setError('');
            }}
          >
            {register ? 'Already have an account? Sign in' : 'New to ApplyFlow? Create an account'}
          </button>
        </section>
      </main>
    );
  }

  const navItems: [string, React.ComponentType<{ size?: number }>][] = [
    ['Overview', LayoutDashboard],
    ['Applications', BriefcaseBusiness],
    ['Follow-ups', CheckCircle2],
    ['Interviews', CalendarDays],
    ['Analytics', BarChart3],
    ['Profile', UserRound],
  ];

  const candidateInitials = (profile?.name || 'AF')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <span>AF</span>
          <strong>ApplyFlow</strong>
        </div>
        <p className="workspace-label">YOUR WORKSPACE</p>
        <nav>
          {navItems.map(([item, Icon]) => (
            <button
              key={item}
              className={section === item ? 'active' : ''}
              onClick={() => {
                setSection(item);
                setError('');
                setProfileSuccess('');
              }}
            >
              <Icon size={17} />
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button
            className={`profile-badge ${section === 'Profile' ? 'active' : ''}`}
            onClick={() => {
              setSection('Profile');
              setError('');
              setProfileSuccess('');
            }}
          >
            <div className="profile-avatar">{candidateInitials}</div>
            <div className="profile-info">
              <strong>{profile?.name || 'Candidate'}</strong>
              <span>{profile?.targetRole || 'Personal workspace'}</span>
            </div>
          </button>
          <button
            className="logout"
            onClick={() => {
              localStorage.removeItem('applyflow_token');
              setLogged(false);
            }}
          >
            <LogOut size={16} />Log out
          </button>
        </div>
      </aside>

      <main className="content">
        <header>
          <div>
            <p className="eyebrow">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
            </p>
            <h1>
              {section === 'Profile'
                ? 'Your Career Profile'
                : 'Your job search, in focus.'}
            </h1>
            <p className="muted">
              {section === 'Profile'
                ? 'Manage your professional identity, career targets, key skills, and online presence.'
                : 'Track opportunities, stay ready, and follow up at the right time.'}
            </p>
          </div>
          {section !== 'Profile' && (
            <button
              onClick={() => {
                setSection('Applications');
                setError('');
                setShowForm(true);
              }}
            >
              <Plus size={17} /> Add application
            </button>
          )}
        </header>

        {error && <div className="error">{error}</div>}
        {loading && (
          <div className="loading">
            <span className="spinner" />Loading your workspace…
          </div>
        )}
        {notifications.length > 0 && (
          <section className="notifications">
            {notifications.map((notification) => (
              <div className="notification" key={notification.id}>
                <span>{notification.message}</span>
                <button className="secondary" onClick={() => readNotification(notification.id)}>
                  Mark read
                </button>
              </div>
            ))}
          </section>
        )}

        {section === 'Applications' && showForm && (
          <ApplicationFormPanel
            form={form}
            setForm={setForm}
            saving={saving}
            editingId={editingId}
            onSubmit={addApplication}
            onCancel={() => {
              setShowForm(false);
              setEditingId(null);
              setForm(emptyForm());
            }}
          />
        )}

        {dashboard && section === 'Overview' && (
          <>
            <section className="metrics">
              <Metric label="Total applications" value={dashboard.totalApplications} accent="blue" />
              <Metric label="Added this month" value={dashboard.last30Days} accent="green" />
              <Metric label="Upcoming interviews" value={dashboard.upcomingInterviews} accent="orange" />
              <Metric label="Follow-ups due" value={dashboard.overdueFollowUps} accent="red" />
            </section>
            {dashboard.totalApplications === 0 ? (
              <EmptyOverview
                onAdd={() => {
                  setSection('Applications');
                  setShowForm(true);
                }}
              />
            ) : (
              <section className="grid">
                <ApplicationPanel
                  applications={applications}
                  onEdit={editApplication}
                  onDelete={deleteApplication}
                  onHistory={viewHistory}
                  onExport={exportApplications}
                />
                <PipelinePanel dashboard={dashboard} />
              </section>
            )}
          </>
        )}

        {section === 'Applications' && (
          <ApplicationPanel
            applications={applications}
            onEdit={editApplication}
            onDelete={deleteApplication}
            onHistory={viewHistory}
            onExport={exportApplications}
          />
        )}

        {section === 'Analytics' && dashboard && <PipelinePanel dashboard={dashboard} />}

        {section === 'Follow-ups' && (
          <FollowUpPanel
            applications={applications}
            followUps={followUps}
            form={followUpForm}
            setForm={setFollowUpForm}
            saving={saving}
            onSubmit={addFollowUp}
            onComplete={completeFollowUp}
          />
        )}

        {section === 'Interviews' && (
          <InterviewPanel
            applications={applications}
            interviews={interviews}
            form={interviewForm}
            setForm={setInterviewForm}
            saving={saving}
            onSubmit={addInterview}
            onCancel={cancelInterview}
          />
        )}

        {section === 'Profile' && (
          <ProfilePanel
            profile={profile}
            onSave={saveProfile}
            saving={profileSaving}
            success={profileSuccess}
          />
        )}

        {history.length > 0 && (
          <section className="panel history-panel">
            <div className="panel-head">
              <h2>Status history</h2>
              <button className="secondary" onClick={() => setHistory([])}>
                Close
              </button>
            </div>
            {history.map((item) => (
              <div className="row" key={item.id}>
                <div className="job">
                  <strong>
                    {item.previousStatus ? `${label(item.previousStatus)} → ` : 'Created → '}
                    {label(item.newStatus)}
                  </strong>
                  <span>
                    {new Date(item.changedAt).toLocaleString()}
                    {item.note ? ` · ${item.note}` : ''}
                  </span>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

function ProfilePanel({
  profile,
  onSave,
  saving,
  success,
}: {
  profile: Profile | null;
  onSave: (data: Partial<Profile>) => Promise<void>;
  saving: boolean;
  success: string;
}) {
  const [formData, setFormData] = useState<Partial<Profile>>({
    name: profile?.name || '',
    headline: profile?.headline || '',
    phone: profile?.phone || '',
    location: profile?.location || '',
    bio: profile?.bio || '',
    targetRole: profile?.targetRole || '',
    targetSalary: profile?.targetSalary || '',
    experienceYears: profile?.experienceYears ?? undefined,
    skills: profile?.skills || '',
    linkedinUrl: profile?.linkedinUrl || '',
    githubUrl: profile?.githubUrl || '',
    portfolioUrl: profile?.portfolioUrl || '',
    preferredWorkMode: profile?.preferredWorkMode || 'HYBRID',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        headline: profile.headline || '',
        phone: profile.phone || '',
        location: profile.location || '',
        bio: profile.bio || '',
        targetRole: profile.targetRole || '',
        targetSalary: profile.targetSalary || '',
        experienceYears: profile.experienceYears ?? undefined,
        skills: profile.skills || '',
        linkedinUrl: profile.linkedinUrl || '',
        githubUrl: profile.githubUrl || '',
        portfolioUrl: profile.portfolioUrl || '',
        preferredWorkMode: profile.preferredWorkMode || 'HYBRID',
      });
    }
  }, [profile]);

  const handleChange = (key: keyof Profile) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const val =
      event.target.type === 'number'
        ? event.target.value === ''
          ? undefined
          : Number(event.target.value)
        : event.target.value;
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const parsedSkills = (formData.skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const heroInitials = (formData.name || profile?.name || 'AF')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div>
      <section className="profile-hero">
        <div className="profile-hero-avatar">{heroInitials}</div>
        <div className="profile-hero-details">
          <h2>{formData.name || 'Your Name'}</h2>
          <p className="profile-hero-headline">
            {formData.headline || 'Add your professional headline (e.g. Senior Full-Stack Engineer)'}
          </p>
          <div className="profile-hero-tags">
            {formData.targetRole && <span className="pill">{formData.targetRole}</span>}
            {formData.location && <span className="pill assessment">📍 {formData.location}</span>}
            {formData.preferredWorkMode && (
              <span className="pill interview">💼 {label(formData.preferredWorkMode)}</span>
            )}
            {formData.experienceYears != null && (
              <span className="pill">⏱️ {formData.experienceYears} yrs exp</span>
            )}
          </div>
          {(formData.linkedinUrl || formData.githubUrl || formData.portfolioUrl) && (
            <div className="profile-hero-links">
              {formData.linkedinUrl && (
                <a href={formData.linkedinUrl} target="_blank" rel="noreferrer">
                  <Link2 size={14} /> LinkedIn
                </a>
              )}
              {formData.githubUrl && (
                <a href={formData.githubUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} /> GitHub
                </a>
              )}
              {formData.portfolioUrl && (
                <a href={formData.portfolioUrl} target="_blank" rel="noreferrer">
                  <Globe size={14} /> Portfolio
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Candidate Profile & Career Preferences</h2>
            <p className="panel-subtitle">
              Your profile details are stored securely and used to personalize your job search workspace.
            </p>
          </div>
        </div>

        {success && <div className="success-banner">✓ {success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="profile-form-grid">
            <div className="profile-section-title">Identity & Contact</div>

            <label>
              Full Name *
              <input
                value={formData.name || ''}
                onChange={handleChange('name')}
                placeholder="e.g. Jane Doe"
                required
              />
            </label>

            <label>
              Account Email
              <input
                value={profile?.email || ''}
                disabled
                title="Email is managed by your ApplyFlow account"
                style={{ background: '#f2f4f7', cursor: 'not-allowed' }}
              />
            </label>

            <label>
              Phone Number
              <input
                value={formData.phone || ''}
                onChange={handleChange('phone')}
                placeholder="e.g. +1 (555) 019-2834"
              />
            </label>

            <label>
              Location / City
              <input
                value={formData.location || ''}
                onChange={handleChange('location')}
                placeholder="e.g. Bengaluru, India or San Francisco, CA"
              />
            </label>

            <div className="profile-section-title">Career Targets & Preferences</div>

            <label className="full-width">
              Professional Headline
              <input
                value={formData.headline || ''}
                onChange={handleChange('headline')}
                placeholder="e.g. Full-Stack Engineer | Java, Spring Boot, React & TypeScript"
              />
            </label>

            <label>
              Target Job Title
              <input
                value={formData.targetRole || ''}
                onChange={handleChange('targetRole')}
                placeholder="e.g. Senior Software Engineer"
              />
            </label>

            <label>
              Target Salary / Compensation
              <input
                value={formData.targetSalary || ''}
                onChange={handleChange('targetSalary')}
                placeholder="e.g. ₹25 - 35 LPA or $140,000 / yr"
              />
            </label>

            <label>
              Preferred Work Mode
              <select
                value={formData.preferredWorkMode || 'HYBRID'}
                onChange={handleChange('preferredWorkMode')}
              >
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ONSITE">Onsite</option>
              </select>
            </label>

            <label>
              Years of Experience
              <input
                type="number"
                min={0}
                max={50}
                value={formData.experienceYears ?? ''}
                onChange={handleChange('experienceYears')}
                placeholder="e.g. 4"
              />
            </label>

            <div className="profile-section-title">Professional Summary & Bio</div>

            <label className="full-width">
              About You / Elevator Pitch
              <textarea
                value={formData.bio || ''}
                onChange={handleChange('bio')}
                placeholder="Brief summary of your background, technical interests, or what makes you stand out..."
              />
            </label>

            <div className="profile-section-title">Skills & Tech Stack</div>

            <label className="full-width">
              Skills (comma separated)
              <input
                value={formData.skills || ''}
                onChange={handleChange('skills')}
                placeholder="e.g. Java, Spring Boot, React, TypeScript, PostgreSQL, Docker, AWS"
              />
              {parsedSkills.length > 0 && (
                <div className="skills-tags">
                  {parsedSkills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </label>

            <div className="profile-section-title">Online Presence & Links</div>

            <label>
              LinkedIn Profile URL
              <input
                type="url"
                value={formData.linkedinUrl || ''}
                onChange={handleChange('linkedinUrl')}
                placeholder="https://linkedin.com/in/username"
              />
            </label>

            <label>
              GitHub Profile URL
              <input
                type="url"
                value={formData.githubUrl || ''}
                onChange={handleChange('githubUrl')}
                placeholder="https://github.com/username"
              />
            </label>

            <label className="full-width">
              Personal Portfolio / Website URL
              <input
                type="url"
                value={formData.portfolioUrl || ''}
                onChange={handleChange('portfolioUrl')}
                placeholder="https://yourportfolio.dev"
              />
            </label>
          </div>

          <button disabled={saving}>
            <Save size={16} /> {saving ? 'Saving changes…' : 'Save Profile Changes'}
          </button>
        </form>
      </section>
    </div>
  );
}

function ApplicationFormPanel({ form, setForm, saving, editingId, onSubmit, onCancel }: { form: ApplicationForm; setForm: React.Dispatch<React.SetStateAction<ApplicationForm>>; saving: boolean; editingId: string | null; onSubmit: (event: React.FormEvent) => void; onCancel: () => void }) {
  const field = (key: keyof ApplicationForm) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: event.target.value });
  return <section className="panel form-panel"><div className="panel-head"><div><h2>{editingId ? 'Edit application' : 'Add application'}</h2><p className="panel-subtitle">Keep the details you’ll need for your next step.</p></div><button className="secondary icon-button" onClick={onCancel}>×</button></div><form className="application-form" onSubmit={onSubmit}><label>Company<input value={form.companyName} maxLength={160} onChange={field('companyName')} required placeholder="e.g. Glenwood Systems" /></label><label>Job title<input value={form.jobTitle} maxLength={200} onChange={field('jobTitle')} required placeholder="e.g. Software Engineer" /></label><label>Source<select value={form.source} onChange={field('source')}><option>COMPANY_WEBSITE</option><option>LINKEDIN</option><option>NAUKRI</option><option>REFERRAL</option><option>OTHER</option></select></label><label>Job type<select value={form.jobType} onChange={field('jobType')}><option>FULL_TIME</option><option>PART_TIME</option><option>CONTRACT</option><option>INTERNSHIP</option></select></label><label>Work mode<select value={form.workMode} onChange={field('workMode')}><option>HYBRID</option><option>REMOTE</option><option>ONSITE</option></select></label><label>Applied date<input type="date" value={form.appliedDate} onChange={field('appliedDate')} required /></label><label>Priority<select value={form.priority} onChange={field('priority')}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label><label>Status<select value={form.status} onChange={field('status')}><option>APPLIED</option><option>SAVED</option><option>ASSESSMENT</option><option>INTERVIEW</option><option>OFFER</option><option>REJECTED</option><option>WITHDRAWN</option></select></label><button disabled={saving}>{saving ? 'Saving…' : 'Save application'} <ChevronRight size={16} /></button></form></section>;
}

function ApplicationPanel({ applications, onEdit, onDelete, onHistory, onExport }: { applications: Application[]; onEdit: (application: Application) => void; onDelete: (id: string) => void; onHistory: (id: string) => void; onExport: () => void }) {
  const [query, setQuery] = useState(''); const filtered = applications.filter((application) => `${application.companyName} ${application.jobTitle} ${application.status}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="panel"><div className="panel-head"><div><h2>Applications</h2><p className="panel-subtitle">Your latest opportunities</p></div><button className="secondary" onClick={onExport}><Download size={15} /> Export CSV</button></div>{applications.length === 0 ? <div className="empty">No applications yet. Add your first opportunity to start tracking.</div> : <><label className="search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search company, role, or status" /></label><div className="table">{filtered.length === 0 ? <div className="empty compact">No applications match that search.</div> : filtered.map((application) => <div className="row" key={application.id}><div className="company-icon">{application.companyName.slice(0, 1).toUpperCase()}</div><div className="job"><strong>{application.jobTitle}</strong><span>{application.companyName} · {label(application.source)}</span></div><span className={`pill ${application.status.toLowerCase()}`}>{label(application.status)}</span><time>{application.appliedDate}</time><div className="row-actions"><button className="secondary" onClick={() => onHistory(application.id)}>History</button><button className="secondary" onClick={() => onEdit(application)}>Edit</button><button className="danger" onClick={() => onDelete(application.id)}>Delete</button></div></div>)}</div></>}</section>;
}

function PipelinePanel({ dashboard }: { dashboard: Dashboard }) { return <section className="panel"><div className="panel-head"><div><h2>Pipeline health</h2><p className="panel-subtitle">See where your search stands</p></div></div>{Object.entries(dashboard.byStatus).map(([status, count]) => <div className="bar-row" key={status}><span>{label(status)}</span><div><i style={{ width: `${dashboard.totalApplications ? Math.max(4, count / dashboard.totalApplications * 100) : 0}%` }} /></div><b>{count}</b></div>)}<div className="rates"><div><strong>{Math.round(dashboard.interviewRate * 100)}%</strong><span>Interview rate</span></div><div><strong>{Math.round(dashboard.offerRate * 100)}%</strong><span>Offer rate</span></div></div></section>; }
function Metric({ label: metricLabel, value, accent }: { label: string; value: number; accent: string }) { return <div className={`metric ${accent}`}><span className="metric-label">{metricLabel}</span><strong>{value}</strong><small>tracked in your workspace</small></div>; }
function EmptyOverview({ onAdd }: { onAdd: () => void }) { return <section className="empty-overview"><div className="empty-icon"><Sparkles size={24} /></div><h2>Build your career pipeline</h2><p>Start by adding the roles you’re excited about. ApplyFlow keeps applications, interviews, and follow-ups together so nothing slips through.</p><button onClick={onAdd}><Plus size={17} /> Add your first application <ChevronRight size={16} /></button></section>; }

function FollowUpPanel({ applications, followUps, form, setForm, saving, onSubmit, onComplete }: { applications: Application[]; followUps: FollowUp[]; form: { dueDate: string; type: string; notes: string; applicationId: string }; setForm: React.Dispatch<React.SetStateAction<{ dueDate: string; type: string; notes: string; applicationId: string }>>; saving: boolean; onSubmit: (event: React.FormEvent) => void; onComplete: (id: string) => void }) {
  return <section className="panel"><div className="panel-head"><div><h2>Follow-ups</h2><p className="panel-subtitle">Small actions that keep conversations moving.</p></div></div><form className="application-form" onSubmit={onSubmit}><label>Due date<input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} required /></label><label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>EMAIL</option><option>CALL</option><option>LINKEDIN_MESSAGE</option><option>OTHER</option></select></label><label>Application<select value={form.applicationId} onChange={(event) => setForm({ ...form, applicationId: event.target.value })}><option value="">No application</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}</select></label><label>Notes<input value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="What is the next step?" /></label><button disabled={saving}>Add follow-up</button></form>{followUps.length === 0 ? <div className="empty">No follow-ups yet.</div> : followUps.map((followUp) => <div className="row" key={followUp.id}><div className="job"><strong>{label(followUp.type)}</strong><span>Due {followUp.dueDate}{followUp.notes ? ` · ${followUp.notes}` : ''}</span></div>{followUp.completed ? <span className="pill">Completed</span> : <button className="secondary" onClick={() => onComplete(followUp.id)}>Complete</button>}</div>)}</section>;
}

function InterviewPanel({ applications, interviews, form, setForm, saving, onSubmit, onCancel }: { applications: Application[]; interviews: Interview[]; form: { scheduledAt: string; roundName: string; type: string; meetingLink: string; notes: string; applicationId: string }; setForm: React.Dispatch<React.SetStateAction<{ scheduledAt: string; roundName: string; type: string; meetingLink: string; notes: string; applicationId: string }>>; saving: boolean; onSubmit: (event: React.FormEvent) => void; onCancel: (id: string) => void }) {
  return <section className="panel"><div className="panel-head"><div><h2>Interviews</h2><p className="panel-subtitle">Never walk into a conversation unprepared.</p></div></div><form className="application-form" onSubmit={onSubmit}><label>Date and time<input type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} required /></label><label>Round<input value={form.roundName} onChange={(event) => setForm({ ...form, roundName: event.target.value })} required placeholder="Technical round" /></label><label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>VIDEO</option><option>PHONE</option><option>ONSITE</option><option>OTHER</option></select></label><label>Application<select value={form.applicationId} onChange={(event) => setForm({ ...form, applicationId: event.target.value })}><option value="">No application</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}</select></label><label>Meeting link<input type="url" value={form.meetingLink} onChange={(event) => setForm({ ...form, meetingLink: event.target.value })} placeholder="https://…" /></label><button disabled={saving}>Add interview</button></form>{interviews.length === 0 ? <div className="empty">No upcoming interviews scheduled.</div> : interviews.map((interview) => <div className="row" key={interview.id}><div className="job"><strong>{interview.roundName} · {label(interview.type)}</strong><span>{new Date(interview.scheduledAt).toLocaleString()}</span></div>{interview.cancelled ? <span className="pill rejected">Cancelled</span> : <button className="secondary" onClick={() => onCancel(interview.id)}>Cancel</button>}</div>)}</section>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
