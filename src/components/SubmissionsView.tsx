import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Database, Mail, Phone, MessageSquare, User, CheckCircle2, Trash2, Plus, ChevronRight, Archive, ArchiveRestore, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSubmissions, updateSubmissionStatus, addComment, deleteSubmission, archiveSubmission, unarchiveSubmission, submitForm, SOURCE_LABELS } from '../lib/api';
import type { Submission, Status, Source } from '../lib/api';

const STATUS_LABELS: Record<Status, string> = {
  new: 'Haven\'t talked yet',
  discussing: 'Discussing',
  ordered: 'Ordered',
  fulfilled: 'Fulfilled',
};

const STATUS_ORDER: Status[] = ['new', 'discussing', 'ordered', 'fulfilled'];

interface SubmissionsViewProps {
  token: string;
  onBack: () => void;
}

function DetailView({ submission, token, onBack }: { submission: Submission; token: string; onBack: () => void }) {
  const [s, setS] = useState(submission);
  const [commentText, setCommentText] = useState('');
  const [deleteStep, setDeleteStep] = useState(0);
  const [captchaA] = useState(() => Math.floor(Math.random() * 9) + 1);
  const [captchaB] = useState(() => Math.floor(Math.random() * 9) + 1);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showArchivePrompt, setShowArchivePrompt] = useState(false);

  const currentIdx = STATUS_ORDER.indexOf(s.status);

  const advanceStatus = async (target: Status) => {
    try {
      const updated = await updateSubmissionStatus(token, s.id, target);
      setS(updated);
      if (target === 'fulfilled') {
        setShowArchivePrompt(true);
      }
    } catch {}
  };

  const handleArchive = async () => {
    try {
      await archiveSubmission(token, s.id);
      onBack();
    } catch {}
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      const updated = await addComment(token, s.id, commentText);
      setS(updated);
      setCommentText('');
    } catch {}
  };

  const handleDelete = async () => {
    if (deleteStep === 0) { setDeleteStep(1); return; }
    if (deleteStep === 1) { setDeleteStep(2); return; }
    if (deleteStep === 2) {
      if (parseInt(captchaAnswer) !== captchaA + captchaB) {
        setDeleteError('Wrong answer');
        return;
      }
      setDeleting(true);
      try {
        await deleteSubmission(token, s.id);
        onBack();
      } catch {}
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
      <div className="flex items-center gap-3 mb-8">
        <button onClick={onBack} className="text-zinc-500 hover:text-orange-500 transition-all">
          <ArrowLeft size={18} />
        </button>
        <span className="font-tech text-[10px] font-bold tracking-[0.4em] text-zinc-400 uppercase">Submission / {s.name}</span>
        {s.archived && (
          <span className="text-[8px] font-mono tracking-widest uppercase px-1.5 py-0.5 border text-zinc-500 border-zinc-700 bg-zinc-900">Archived</span>
        )}
        <span className={`ml-auto text-[8px] font-mono tracking-widest uppercase px-1.5 py-0.5 border ${
          s.source === '3d' ? 'text-orange-600 border-orange-800 bg-orange-900/20' :
          s.source === 'smarthome' ? 'text-blue-500 border-blue-800 bg-blue-900/20' :
          s.source === 'website' ? 'text-emerald-500 border-emerald-800 bg-emerald-900/20' :
          'text-purple-500 border-purple-800 bg-purple-900/20'
        }`}>{s.source === 'manual' && s.sourceLabel ? s.sourceLabel : SOURCE_LABELS[s.source]}</span>
      </div>

      {showArchivePrompt && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-orange-600/10 border border-orange-600/30 p-4 mb-6 flex items-center gap-4 flex-wrap">
          <span className="text-[10px] font-mono text-orange-400 tracking-wider">Submission fulfilled. Archive it?</span>
          <motion.button whileTap={{ scale: 0.9 }} onClick={handleArchive} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase bg-orange-600 text-black hover:bg-orange-500 transition-all">Yes, archive</motion.button>
          <button onClick={() => setShowArchivePrompt(false)} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase text-zinc-500 hover:text-zinc-300 transition-all">Not now</button>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="bg-black border border-zinc-800 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-mono text-lg font-bold text-white mb-1">{s.name}</h2>
            <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1"><Mail size={10} />{s.email}</span>
              <span className="flex items-center gap-1"><Phone size={10} />{s.phone}</span>
            </div>
          </div>
          <span className="text-[9px] font-mono text-zinc-600 whitespace-nowrap">{s.created_at}</span>
        </div>
        <div className="border-t border-zinc-800 pt-4 mt-4">
          <p className="text-xs font-mono text-zinc-400 leading-relaxed">{s.message}</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="bg-black border border-zinc-800 p-6 mb-6">
        <label className="text-[9px] font-bold text-zinc-500 mb-4 block tracking-[0.3em] uppercase">Status</label>
        {s.archived ? (
          <div className="flex items-center gap-2">
            {STATUS_ORDER.map((st, i) => {
              const isActive = i <= currentIdx;
              return (
                <div key={st} className={`px-3 py-2 text-[9px] font-bold font-mono tracking-widest uppercase border border-zinc-800 ${isActive ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-900 text-zinc-700'}`}>
                  {STATUS_LABELS[st]}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-0">
            {STATUS_ORDER.map((st, i) => {
              const isActive = i <= currentIdx;
              const isCurrent = i === currentIdx;
              return (
                <motion.div key={st} className="flex-1 flex items-center" whileTap={{ scale: 0.97 }}>
                  <button
                    onClick={() => advanceStatus(st)}
                    className={`flex items-center justify-center h-9 px-3 text-[9px] font-bold font-mono tracking-widest uppercase transition-all border-r border-zinc-800 last:border-r-0 flex-1 relative
                      ${isCurrent ? 'bg-orange-600 text-black' : isActive ? 'bg-orange-600/20 text-orange-500' : 'bg-zinc-900 text-zinc-600 hover:text-zinc-400'}`}
                  >
                    {isCurrent && (
                      <motion.span layoutId="status-glow" className="absolute inset-0 bg-orange-500/20" initial={false} transition={{ type: 'spring', stiffness: 300, damping: 25 }} />
                    )}
                    <span className="relative z-10">{STATUS_LABELS[st]}</span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="bg-black border border-zinc-800 p-6 mb-6">
        <label className="text-[9px] font-bold text-zinc-500 mb-4 block tracking-[0.3em] uppercase">Comments ({s.comments.length})</label>
        <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
          {s.comments.length === 0 && (
            <p className="text-[10px] font-mono text-zinc-600 italic">No comments yet</p>
          )}
          <AnimatePresence initial={false}>
            {s.comments.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="border-l-2 border-zinc-700 pl-3"
              >
                <p className="text-xs font-mono text-zinc-300 leading-relaxed">{c.text}</p>
                <span className="text-[8px] font-mono text-zinc-600">{c.created_at}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {!s.archived && (
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              className="flex-1 px-3 py-2 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700"
              placeholder="Write a comment..."
            />
            <motion.button whileTap={{ scale: 0.9 }} onClick={handleAddComment} className="px-3 py-2 bg-zinc-800 text-zinc-400 hover:bg-orange-600 hover:text-black transition-all">
              <Plus size={14} />
            </motion.button>
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="bg-black border border-zinc-800 p-6">
        {s.archived ? (
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-600 italic">Read-only (archived)</span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={async () => { try { await unarchiveSubmission(token, s.id); onBack(); } catch {} }}
              className="flex items-center gap-2 px-3 py-1.5 text-[9px] font-mono tracking-widest uppercase bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-orange-600 hover:text-black hover:border-orange-600 transition-all"
            >
              <ArchiveRestore size={12} /> Bring back from hell
            </motion.button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {deleteStep === 0 && (
              <motion.button key="step0" exit={{ opacity: 0 }} onClick={handleDelete} className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-red-700 hover:text-red-500 transition-colors">
                <Trash2 size={12} /> Delete submission
              </motion.button>
            )}
            {deleteStep === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 flex-wrap">
                <span className="text-[10px] font-mono text-red-600">Are you sure? This cannot be undone.</span>
                <motion.button whileTap={{ scale: 0.9 }} onClick={handleDelete} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase bg-red-900/50 text-red-400 border border-red-800 hover:bg-red-800 transition-all">Yes, delete</motion.button>
                <button onClick={() => setDeleteStep(0)} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase text-zinc-500 hover:text-zinc-300 transition-all">Cancel</button>
              </motion.div>
            )}
            {deleteStep === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                <p className="text-[10px] font-mono text-red-600">Really? Final confirmation. Solve the captcha to delete:</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-black text-orange-500 bg-zinc-900 border border-zinc-700 px-3 py-2">{captchaA} + {captchaB} = ?</span>
                  <input
                    type="text"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    className="w-20 px-3 py-2 text-xs font-mono bg-zinc-900 border border-zinc-800 text-orange-500 focus:border-orange-600 outline-none placeholder:text-zinc-700"
                    placeholder="?"
                  />
                </div>
                {deleteError && <p className="text-[9px] font-mono text-red-500">{deleteError}</p>}
                <div className="flex gap-2">
                  <motion.button whileTap={{ scale: 0.9 }} onClick={handleDelete} disabled={deleting} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase bg-red-900/50 text-red-400 border border-red-800 hover:bg-red-800 transition-all">
                    {deleting ? 'DELETING...' : 'Confirm delete'}
                  </motion.button>
                  <button onClick={() => { setDeleteStep(0); setCaptchaAnswer(''); setDeleteError(''); }} className="px-3 py-1 text-[9px] font-mono tracking-widest uppercase text-zinc-500 hover:text-zinc-300 transition-all">Cancel</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function SubmissionsView({ token, onBack }: SubmissionsViewProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tab, setTab] = useState<'active' | 'archived'>('active');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', email: '', phone: '', message: '', source: 'manual' as Source, sourceLabel: '' });
  const [sourceOpen, setSourceOpen] = useState(false);

  const load = useCallback(() => {
    getSubmissions(token).then(setSubmissions).catch(console.error).finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const active = submissions.filter(s => !s.archived);
  const archived = submissions.filter(s => s.archived);
  const list = tab === 'active' ? active : archived;
  const selected = submissions.find(s => s.id === selectedId);

  if (selected) {
    return (
      <div className="min-h-screen bg-[#050505] text-zinc-200 p-6 relative">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <DetailView submission={selected} token={token} onBack={() => { setSelectedId(null); load(); }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-200 p-6 relative">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="relative z-10 max-w-4xl mx-auto">
        <nav className="flex items-center gap-4 mb-8 pt-4">
          <button onClick={onBack} className="text-zinc-500 hover:text-orange-500 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-3">
            <Database size={16} className="text-orange-500" />
            <span className="font-tech text-[10px] font-bold tracking-[0.4em] text-zinc-400 uppercase">Submissions DB</span>
          </div>
        </nav>

        {/* Tabs */}
        <div className="flex gap-0 mb-8 border-b border-zinc-800">
          <button
            onClick={() => setTab('active')}
            className={`px-5 py-3 text-[9px] font-mono tracking-[0.3em] uppercase transition-all border-b-2 ${
              tab === 'active' ? 'text-orange-500 border-orange-600' : 'text-zinc-600 border-transparent hover:text-zinc-400'
            }`}
          >
            Active ({active.length})
          </button>
          <button
            onClick={() => setTab('archived')}
            className={`px-5 py-3 text-[9px] font-mono tracking-[0.3em] uppercase transition-all border-b-2 flex items-center gap-2 ${
              tab === 'archived' ? 'text-orange-500 border-orange-600' : 'text-zinc-600 border-transparent hover:text-zinc-400'
            }`}
          >
            <Archive size={12} />
            Archived ({archived.length})
          </button>
        </div>

        {tab === 'active' && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="mb-6 flex items-center gap-2 px-4 py-2 text-[9px] font-mono tracking-[0.3em] uppercase border border-dashed border-zinc-700 text-zinc-500 hover:text-orange-400 hover:border-orange-500/40 transition-all w-full justify-center"
          >
            <Plus size={12} /> Manual Entry
          </motion.button>
        )}

        {/* Create modal */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
              onClick={() => setShowCreateModal(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-[#0a0a0a] border border-zinc-800 p-6 relative"
              >
                <div className="absolute -inset-[1px] bg-gradient-to-r from-orange-500/10 to-red-600/10 -z-10" />
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-tech text-sm font-bold tracking-widest text-white uppercase italic">New Submission</h2>
                  <button onClick={() => setShowCreateModal(false)} className="text-zinc-600 hover:text-zinc-400 transition-colors">
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  await submitForm(createForm, createForm.source);
                  setShowCreateModal(false);
                  setCreateForm({ name: '', email: '', phone: '', message: '', source: 'manual', sourceLabel: '' });
                  load();
                }} className="space-y-4">
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Name</label>
                    <input required value={createForm.name} onChange={(e) => setCreateForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700" placeholder="Full name" />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Email</label>
                    <input type="email" required value={createForm.email} onChange={(e) => setCreateForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700" placeholder="email@domain.com" />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Phone</label>
                    <input required value={createForm.phone} onChange={(e) => setCreateForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700" placeholder="+36 __ ___ ____" />
                  </div>
                  <div className="relative">
                    <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Source</label>
                    <button type="button" onClick={() => setSourceOpen(!sourceOpen)}
                      className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none text-left flex items-center justify-between">
                      <span>{SOURCE_LABELS[createForm.source]}</span>
                      <ChevronRight size={12} className={`transition-transform ${sourceOpen ? 'rotate-90' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {sourceOpen && (
                        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                          className="absolute z-10 w-full bg-zinc-900 border border-zinc-700 mt-1">
                          {(Object.keys(SOURCE_LABELS) as Source[]).map((src) => (
                            <button key={src} type="button" onClick={() => { setCreateForm(f => ({ ...f, source: src })); setSourceOpen(false); }}
                              className={`w-full text-left px-4 py-2.5 text-xs font-mono transition-colors ${createForm.source === src ? 'bg-orange-600/20 text-orange-400' : 'text-zinc-400 hover:bg-zinc-800'}`}>
                              {SOURCE_LABELS[src]}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {createForm.source === 'manual' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Custom source label</label>
                        <input value={createForm.sourceLabel} onChange={(e) => setCreateForm(f => ({ ...f, sourceLabel: e.target.value }))}
                          className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700" placeholder="e.g. Phone call, Email, Walk-in..." />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 mb-1 block tracking-[0.3em] uppercase">Message</label>
                    <textarea required rows={3} value={createForm.message} onChange={(e) => setCreateForm(f => ({ ...f, message: e.target.value }))}
                      className="w-full px-4 py-3 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-orange-600 outline-none placeholder:text-zinc-700 resize-none" placeholder="Project details..." />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setShowCreateModal(false)}
                      className="flex-1 py-3 text-[9px] font-mono tracking-widest uppercase border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-all">Cancel</button>
                    <motion.button type="submit" whileTap={{ scale: 0.95 }}
                      className="flex-1 py-3 text-[9px] font-mono tracking-widest uppercase bg-orange-600 text-black font-bold hover:bg-orange-500 transition-all">Create</motion.button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="text-center py-20">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex p-4 rounded-none bg-zinc-900 text-orange-600 border border-zinc-700 mb-4 animate-pulse">
              <Database size={24} />
            </motion.div>
            <p className="text-zinc-500 text-[10px] font-mono tracking-widest uppercase">Loading data...</p>
          </div>
        ) : list.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20 border border-zinc-800 bg-black/50">
            <div className={`inline-flex p-4 rounded-none ${tab === 'archived' ? 'bg-zinc-900 text-zinc-600 border-zinc-700' : 'bg-zinc-900 text-orange-600 border-zinc-700'} border mb-4`}>
              {tab === 'archived' ? <Archive size={24} /> : <Database size={24} />}
            </div>
            <p className="text-zinc-500 text-[10px] font-mono tracking-widest uppercase">
              {tab === 'archived' ? 'No archived submissions' : 'No submissions yet'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {list.map((s, idx) => {
                const statusIdx = STATUS_ORDER.indexOf(s.status);
                return (
                  <motion.button
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0, padding: 0 }}
                    transition={{ delay: idx * 0.04, type: 'spring', stiffness: 300, damping: 28 }}
                    onClick={() => setSelectedId(s.id)}
                    className="w-full text-left bg-black border border-zinc-800 p-5 group hover:border-zinc-700 transition-all cursor-pointer overflow-hidden"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <User size={14} className="text-orange-500 group-hover:text-orange-400 transition-colors" />
                        <span className="font-mono text-sm font-bold text-white group-hover:text-orange-400 transition-colors">{s.name}</span>
                        <span className={`text-[8px] font-mono tracking-widest uppercase px-1.5 py-0.5 border ${
                          s.status === 'fulfilled' ? 'text-emerald-500 border-emerald-800 bg-emerald-900/20' :
                          s.status === 'ordered' ? 'text-blue-500 border-blue-800 bg-blue-900/20' :
                          s.status === 'discussing' ? 'text-yellow-500 border-yellow-800 bg-yellow-900/20' :
                          'text-zinc-500 border-zinc-700 bg-zinc-900'
                        }`}>
                          {STATUS_LABELS[s.status]}
                        </span>
                        {s.archived && <ArchiveRestore size={10} className="text-zinc-600" />}
                      </div>
                      <ChevronRight size={14} className="text-zinc-600 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-500">
                      <span>{s.email}</span>
                      <span className={`px-1.5 py-0.5 border text-[8px] tracking-widest ${
                        s.source === '3d' ? 'text-orange-600 border-orange-800 bg-orange-900/20' :
                        s.source === 'smarthome' ? 'text-blue-500 border-blue-800 bg-blue-900/20' :
                        s.source === 'website' ? 'text-emerald-500 border-emerald-800 bg-emerald-900/20' :
                        'text-purple-500 border-purple-800 bg-purple-900/20'
                      }`}>{s.source === 'manual' && s.sourceLabel ? s.sourceLabel : SOURCE_LABELS[s.source]}</span>
                      <span>{s.created_at}</span>
                      {s.comments.length > 0 && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-orange-600">{s.comments.length} comments</motion.span>
                      )}
                    </div>
                    <div className="flex gap-1 mt-3">
                      {STATUS_ORDER.map((st, i) => (
                        <motion.div
                          key={st}
                          animate={{ backgroundColor: i <= statusIdx ? 'rgb(234, 88, 12)' : 'rgb(39, 39, 42)' }}
                          transition={{ duration: 0.3 }}
                          className="h-1 flex-1 rounded-full"
                        />
                      ))}
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
