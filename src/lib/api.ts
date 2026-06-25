export type Status = 'new' | 'discussing' | 'ordered' | 'fulfilled';
export type Source = 'smarthome' | '3d' | 'website' | 'manual';

export interface Comment {
  text: string;
  created_at: string;
}

export interface Submission {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  created_at: string;
  status: Status;
  comments: Comment[];
  archived: boolean;
  source: Source;
  sourceLabel?: string;
}

export const SOURCE_LABELS: Record<Source, string> = {
  smarthome: 'Smarthome',
  '3d': '3D Printing',
  website: 'Web Műhely',
  manual: 'Manual',
};

function getSubmissionsFromStorage(): Submission[] {
  try {
    const raw = JSON.parse(localStorage.getItem('okosor_submissions') || '[]');
    return raw.map((s: any) => ({
      ...s,
      status: s.status || 'new',
      comments: s.comments || [],
      archived: s.archived || false,
      source: s.source || 'website',
      sourceLabel: s.sourceLabel || undefined,
    }));
  } catch {
    return [];
  }
}

function saveSubmissionsToStorage(subs: Submission[]) {
  localStorage.setItem('okosor_submissions', JSON.stringify(subs));
}

export async function submitForm(data: { name: string; email: string; phone: string; message: string; sourceLabel?: string }, source: Source = 'website') {
  const subs = getSubmissionsFromStorage();
  const submission: Submission = {
    id: Date.now(),
    ...data,
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
    status: 'new',
    comments: [],
    archived: false,
    source,
    sourceLabel: data.sourceLabel || undefined,
  };
  subs.unshift(submission);
  saveSubmissionsToStorage(subs);
  return { id: submission.id, message: 'Submission saved' };
}

export async function login(username: string, password: string) {
  await new Promise(r => setTimeout(r, 300));
  if (username === 'admin' && password === 'placeholder') {
    const token = btoa('admin:' + Date.now());
    localStorage.setItem('okosor_token', token);
    return { token, message: 'Login successful' };
  }
  throw new Error('Invalid credentials');
}

export async function getSubmissions(token: string) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  return getSubmissionsFromStorage();
}

export async function updateSubmissionStatus(token: string, id: number, status: Status) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  const subs = getSubmissionsFromStorage();
  const idx = subs.findIndex(s => s.id === id);
  if (idx === -1) throw new Error('Not found');
  subs[idx].status = status;
  saveSubmissionsToStorage(subs);
  return subs[idx];
}

export async function addComment(token: string, id: number, text: string) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  const subs = getSubmissionsFromStorage();
  const idx = subs.findIndex(s => s.id === id);
  if (idx === -1) throw new Error('Not found');
  subs[idx].comments.push({
    text,
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
  });
  saveSubmissionsToStorage(subs);
  return subs[idx];
}

export async function archiveSubmission(token: string, id: number) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  const subs = getSubmissionsFromStorage();
  const idx = subs.findIndex(s => s.id === id);
  if (idx === -1) throw new Error('Not found');
  subs[idx].archived = true;
  saveSubmissionsToStorage(subs);
  return subs[idx];
}

export async function unarchiveSubmission(token: string, id: number) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  const subs = getSubmissionsFromStorage();
  const idx = subs.findIndex(s => s.id === id);
  if (idx === -1) throw new Error('Not found');
  subs[idx].archived = false;
  saveSubmissionsToStorage(subs);
  return subs[idx];
}

export async function deleteSubmission(token: string, id: number) {
  const stored = localStorage.getItem('okosor_token');
  if (!stored || stored !== token) throw new Error('Unauthorized');
  const subs = getSubmissionsFromStorage();
  const filtered = subs.filter(s => s.id !== id);
  saveSubmissionsToStorage(filtered);
  return { message: 'Deleted' };
}
