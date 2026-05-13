import { useEffect, useMemo, useRef, useState } from 'react';
import { X, LogOut, FilePlus2, List, User, MessageCircle, Send, ChevronLeft } from 'lucide-react';
import axiosInstance from '../lib/axios';
import { useCreateReport, useMyReports, useReportById } from '../hooks/useReports';
import { useReportSocket } from '../hooks/useReportSocket';

const API_ERROR = 'Something went wrong. Please try again.';

const initialRegister = {
  fullName: '',
  username: '',
  password: '',
  confirmPassword: '',
};

const initialLogin = {
  username: '',
  password: '',
};

const initialReport = {
  title: '',
  description: '',
  category: 'OTHER',
  files: [],
};

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString();
}

function getAuthorLabel(comment) {
  if (comment?.isAdmin) return comment.admin?.username || 'Admin';
  return comment.user?.fullName || comment.user?.username || 'User';
}

export default function CitizenPortalModal({ open, onClose }) {
  const [mode, setMode] = useState('login');
  const [activeTab, setActiveTab] = useState('submit');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  const [authUser, setAuthUser] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [reportForm, setReportForm] = useState(initialReport);
  const [reportError, setReportError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const endRef = useRef(null);

  const { data: myReports = [], isLoading: reportsLoading } = useMyReports();
  const createReportMutation = useCreateReport();
  const selectedReportQuery = useReportById(selectedReportId);

  const {
    onReportUpdated,
    onCommentAdded,
    offReportUpdated,
    offCommentAdded,
  } = useReportSocket(selectedReportId, authUser?.id || 'guest', authUser?.role || 'user');

  useEffect(() => {
    if (!open) return;

    const stored = localStorage.getItem('citizenUser');
    if (stored) {
      try {
        setAuthUser(JSON.parse(stored));
        setMode('dashboard');
        setActiveTab('submit');
      } catch {
        localStorage.removeItem('citizenUser');
      }
    }

    const checkAuth = async () => {
      try {
        const response = await axiosInstance.get('/auth/user-check');
        if (response.data?.authenticated) {
          setAuthUser(response.data.user);
          localStorage.setItem('citizenUser', JSON.stringify(response.data.user));
          setMode('dashboard');
        }
      } catch {
        // keep login/register visible if not authenticated
      }
    };

    checkAuth();
  }, [open]);

  useEffect(() => {
    if (selectedReportQuery.data) {
      setSelectedReport(selectedReportQuery.data);
    }
  }, [selectedReportQuery.data]);

  useEffect(() => {
    onReportUpdated((payload) => {
      if (!payload?.success) return;
      setSelectedReport((current) => (current && current.id === payload.data.id ? payload.data : current));
    });

    onCommentAdded((payload) => {
      if (!payload?.success) return;
      setSelectedReport((current) => {
        if (!current || current.id !== payload.data.reportId) return current;
        const nextComments = [payload.data, ...(current.comments || [])];
        return { ...current, comments: nextComments };
      });
    });

    return () => {
      offReportUpdated();
      offCommentAdded();
    };
  }, [onReportUpdated, onCommentAdded, offReportUpdated, offCommentAdded]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedReport?.comments?.length]);

  const reportCards = useMemo(() => myReports || [], [myReports]);

  const closePortal = () => {
    setSelectedReportId(null);
    setSelectedReport(null);
    onClose?.();
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setStatusMessage('');
    try {
      const response = await axiosInstance.post('/auth/user-login', loginForm);
      setAuthUser(response.data.user);
      localStorage.setItem('citizenUser', JSON.stringify(response.data.user));
      setMode('dashboard');
      setActiveTab('submit');
      setStatusMessage('Login successful');
    } catch (error) {
      setStatusMessage(error?.response?.data?.message || API_ERROR);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setStatusMessage('');
    try {
      const response = await axiosInstance.post('/auth/user-register', registerForm);
      setAuthUser(response.data.user);
      localStorage.setItem('citizenUser', JSON.stringify(response.data.user));
      setMode('dashboard');
      setActiveTab('submit');
      setStatusMessage('Registration successful');
    } catch (error) {
      setStatusMessage(error?.response?.data?.message || API_ERROR);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axiosInstance.delete('/auth/user-logout');
    } catch {
      // ignore logout errors
    } finally {
      localStorage.removeItem('citizenUser');
      setAuthUser(null);
      setMode('login');
      setActiveTab('submit');
      setSelectedReportId(null);
      setSelectedReport(null);
    }
  };

  const handleSubmitReport = async (event) => {
    event.preventDefault();
    setReportError('');
    try {
      // Create FormData for multipart/form-data with files
      const formData = new FormData();
      formData.append('title', reportForm.title);
      formData.append('description', reportForm.description);
      formData.append('category', reportForm.category);
      
      // Append each file if present
      if (reportForm.files && reportForm.files.length > 0) {
        reportForm.files.forEach((file) => {
          formData.append('photos', file);
        });
      }

      await createReportMutation.mutateAsync(formData);
      setReportForm(initialReport);
      setActiveTab('reports');
      setStatusMessage('Report submitted successfully');
    } catch (error) {
      // Handle field-specific validation errors
      const fieldErrors = error?.response?.data?.errors;
      if (fieldErrors && typeof fieldErrors === 'object') {
        // Combine all field errors into a readable message
        const errorMessages = Object.entries(fieldErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('\n');
        setReportError(errorMessages);
      } else {
        setReportError(error?.response?.data?.message || 'Failed to submit report');
      }
    }
  };

  const handleSendReply = async (event) => {
    event.preventDefault();
    if (!selectedReportId || !chatMessage.trim()) return;
    try {
      await axiosInstance.post(`/reports/${selectedReportId}/comments`, { message: chatMessage });
      setChatMessage('');
    } catch (error) {
      setStatusMessage(error?.response?.data?.message || 'Failed to send reply');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-3 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]" onClick={closePortal} />

      <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/20 bg-slate-950 text-white shadow-[0_30px_120px_rgba(15,23,42,0.55)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-linear-to-r from-cyan-950 via-slate-950 to-emerald-950 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">Citizen Portal</p>
            <h2 className="text-xl font-semibold">Reports dashboard</h2>
          </div>
          <button onClick={closePortal} className="rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {mode === 'dashboard' && authUser ? (
          <div className="grid min-h-[78vh] grid-cols-1 lg:grid-cols-[260px_1fr]">
            <aside className="border-b border-white/10 bg-slate-900/80 p-4 lg:border-b-0 lg:border-r">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Signed in</p>
                <h3 className="mt-2 text-lg font-semibold">{authUser.fullName || authUser.username}</h3>
                <p className="text-sm text-white/60">@{authUser.username}</p>
              </div>

              <nav className="mt-4 space-y-2">
                {[
                  { key: 'submit', label: 'Submit Report', icon: FilePlus2 },
                  { key: 'reports', label: 'View Reports', icon: List },
                  { key: 'profile', label: 'Profile', icon: User },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeTab === key ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-white/80 hover:bg-white/10'}`}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{label}</span>
                  </button>
                ))}
              </nav>

              <button
                onClick={handleLogout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-rose-200 transition hover:bg-rose-500/20"
              >
                <LogOut size={18} />
                Logout
              </button>
            </aside>

            <main className="grid min-h-0 grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
              <section className="min-h-0 border-b border-white/10 bg-slate-950 p-4 lg:border-b-0 lg:border-r">
                {activeTab === 'submit' && (
                  <form onSubmit={handleSubmitReport} className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Submit report</p>
                      <h3 className="mt-2 text-2xl font-semibold">Create a new report</h3>
                      <p className="mt-2 text-sm text-white/60">Your submission appears instantly in your report list.</p>
                    </div>
                    <input
                      value={reportForm.title}
                      onChange={(e) => setReportForm((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="Report title"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition placeholder:text-white/35 focus:border-cyan-400"
                    />
                    <textarea
                      value={reportForm.description}
                      onChange={(e) => setReportForm((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe the issue"
                      rows={6}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition placeholder:text-white/35 focus:border-cyan-400"
                    />
                    <select
                      value={reportForm.category}
                      onChange={(e) => setReportForm((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
                    >
                      <option value="OTHER">Other</option>
                      <option value="INFRASTRUCTURE">Infrastructure</option>
                      <option value="UTILITIES">Utilities</option>
                      <option value="SANITATION">Sanitation</option>
                      <option value="PUBLIC_SAFETY">Public Safety</option>
                      <option value="HUMAN_SERVICES">Human Services</option>
                      <option value="ENVIRONMENT">Environment</option>
                      <option value="TRANSPORTATION">Transportation</option>
                      <option value="GOVERNMENT_SERVICES">Government Services</option>
                      <option value="EMERGENCY">Emergency</option>
                    </select>

                    <div className="space-y-2">
                      <label className="block">
                        <span className="text-xs uppercase tracking-[0.3em] text-cyan-300">Attach images (optional)</span>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => setReportForm((prev) => ({ ...prev, files: Array.from(e.target.files || []) }))}
                          className="mt-2 w-full cursor-pointer rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/60 file:mr-3 file:rounded-xl file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1 file:text-cyan-200 hover:border-cyan-400/50"
                        />
                      </label>
                      {reportForm.files && reportForm.files.length > 0 && (
                        <div className="text-xs text-white/60">
                          {reportForm.files.length} file(s) selected
                          {reportForm.files.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {Array.from(reportForm.files).map((file, i) => (
                                <li key={i} className="text-white/50">• {file.name} ({(file.size / 1024).toFixed(1)} KB)</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>

                    {reportError && (
                      <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200 whitespace-pre-line">
                        {reportError}
                      </div>
                    )}
                    {statusMessage && <p className="text-sm text-emerald-300">{statusMessage}</p>}

                    <button
                      disabled={createReportMutation.isPending}
                      className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FilePlus2 size={18} />
                      {createReportMutation.isPending ? 'Submitting...' : 'Submit Report'}
                    </button>
                  </form>
                )}

                {activeTab === 'reports' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Your reports</p>
                      <h3 className="mt-2 text-2xl font-semibold">Submitted reports</h3>
                    </div>

                    {reportsLoading ? (
                      <p className="text-sm text-white/60">Loading reports...</p>
                    ) : reportCards.length === 0 ? (
                      <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-white/60">
                        No reports yet. Create your first report from the Submit tab.
                      </div>
                    ) : (
                      <div className="grid gap-3">
                        {reportCards.map((report) => (
                          <button
                            key={report.id}
                            onClick={() => {
                              setSelectedReportId(report.id);
                              setActiveTab('reports');
                            }}
                            className="rounded-3xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-cyan-400/50 hover:bg-white/10"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h4 className="text-lg font-semibold">{report.title}</h4>
                                <p className="mt-1 text-sm text-white/55 line-clamp-2">{report.description}</p>
                              </div>
                              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-200">
                                {report.status}
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/50">
                              <span>{formatDate(report.createdAt)}</span>
                              <span>•</span>
                              <span>{report.category}</span>
                              {report.comments?.length ? <span>• {report.comments.length} replies</span> : null}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Profile</p>
                      <h3 className="mt-2 text-2xl font-semibold">Account info</h3>
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 space-y-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-white/45">Full Name</p>
                        <p className="mt-1 text-lg">{authUser.fullName || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-white/45">Username</p>
                        <p className="mt-1 text-lg">@{authUser.username}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-white/45">Role</p>
                        <p className="mt-1 text-lg">Citizen</p>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <section className="min-h-0 bg-slate-900/70 p-4">
                <div className="flex h-full min-h-0 flex-col rounded-3xl border border-white/10 bg-slate-950">
                  <div className="border-b border-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Live report chat</p>
                    <h3 className="mt-2 text-xl font-semibold">{selectedReport ? selectedReport.title : 'Select a report'}</h3>
                  </div>

                  {!selectedReport ? (
                    <div className="grid flex-1 place-items-center p-6 text-center text-white/55">
                      <div>
                        <MessageCircle className="mx-auto mb-3" size={28} />
                        <p>Choose a submitted report to view the details and live replies.</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
                        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Status</p>
                              <p className="mt-1 text-lg font-semibold">{selectedReport.status}</p>
                            </div>
                            <button
                              onClick={() => setSelectedReportId(null)}
                              className="rounded-full bg-white/10 px-3 py-2 text-sm text-white/75 transition hover:bg-white/15"
                            >
                              <ChevronLeft size={16} className="inline-block mr-1" />
                              Back
                            </button>
                          </div>
                          <p className="mt-3 text-sm text-white/65">{selectedReport.description}</p>
                          <p className="mt-2 text-xs text-white/45">Submitted {formatDate(selectedReport.createdAt)}</p>
                        </div>

                        <div className="space-y-3">
                          {(selectedReport.comments || []).map((comment) => {
                            const isAdmin = comment.isAdmin;
                            return (
                              <div key={comment.id} className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}>
                                <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm shadow ${isAdmin ? 'bg-cyan-500 text-slate-950' : 'bg-white/10 text-white'}`}>
                                  <div className="mb-1 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.25em] opacity-80">
                                    <span>{getAuthorLabel(comment)}</span>
                                    <span>{formatDate(comment.createdAt)}</span>
                                  </div>
                                  <p className="leading-relaxed">{comment.message}</p>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={endRef} />
                        </div>
                      </div>

                      <form onSubmit={handleSendReply} className="border-t border-white/10 p-4">
                        <div className="flex gap-3">
                          <input
                            value={chatMessage}
                            onChange={(e) => setChatMessage(e.target.value)}
                            placeholder="Write a reply..."
                            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                          />
                          <button
                            type="submit"
                            disabled={!chatMessage.trim()}
                            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Send size={16} />
                            Send
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </section>
            </main>
          </div>
        ) : (
          <div className="grid min-h-[78vh] grid-cols-1 lg:grid-cols-[1fr_1fr]">
            <div className="bg-linear-to-br from-cyan-900 via-slate-950 to-emerald-950 p-6 lg:p-8">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Welcome</p>
              <h3 className="mt-3 text-3xl font-semibold">Report issues, track replies, and stay connected.</h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/65">
                Register with your full name, log in securely, and open the reports dashboard inside this popup. You can submit a report, see your submissions, and chat with admins in real time.
              </p>
            </div>

            <div className="bg-slate-950 p-6 lg:p-8">
              <div className="mb-5 flex gap-2 rounded-full bg-white/5 p-1">
                <button
                  onClick={() => setMode('login')}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-white/65'}`}
                >
                  Login
                </button>
                <button
                  onClick={() => setMode('register')}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'register' ? 'bg-cyan-400 text-slate-950' : 'text-white/65'}`}
                >
                  Register
                </button>
              </div>

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-semibold">Login</h3>
                    <p className="text-sm text-white/55">Enter your username and password.</p>
                  </div>
                  <input
                    value={loginForm.username}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
                    placeholder="Username"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                    placeholder="Password"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  {statusMessage && <p className="text-sm text-rose-300">{statusMessage}</p>}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
                  >
                    {authLoading ? 'Logging in...' : 'Login'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-semibold">Register</h3>
                    <p className="text-sm text-white/55">Create an account to submit reports.</p>
                  </div>
                  <input
                    value={registerForm.fullName}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Full Name"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  <input
                    value={registerForm.username}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, username: e.target.value }))}
                    placeholder="Username"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                    placeholder="Password"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  <input
                    type="password"
                    value={registerForm.confirmPassword}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirm Password"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-cyan-400"
                  />
                  {statusMessage && <p className="text-sm text-rose-300">{statusMessage}</p>}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
                  >
                    {authLoading ? 'Creating account...' : 'Register'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}