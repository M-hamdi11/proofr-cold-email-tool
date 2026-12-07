const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ACR = new Set(['iit', 'iim', 'bits', 'ucla', 'eth', 'itm', 'itc', 'ibm', 'ai', 'iisc', 'kgen']);
const pretty = (s) => String(s).split(' ').map((w) => (ACR.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
const list = (a) => a.map(pretty).join(', ');
const tags = (a) => (a && a.length ? a.map((x) => `<span class="tag">${esc(pretty(x))}</span>`).join('') : '<span class="muted">None found</span>');
const csv = (v) => v.split(',').map((x) => x.trim()).filter(Boolean);
const STATUS = { draft: 'Draft', sent: 'Sent', replied: 'Replied', no_response: 'No response' };
const MX = { mx_ok: 'The domain accepts email (MX record found). The address itself is a pattern guess.', invalid: 'The domain failed the MX check.', unknown: 'Not checked yet.' };

const S = { step: 1, user: null, matches: null, founders: {}, email: null, preview: {} };

async function api(path, opts = {}) {
    const form = opts.body instanceof FormData;
    const res = await fetch('/api' + path, {
        method: opts.method || 'GET',
        headers: form || !opts.body ? {} : { 'Content-Type': 'application/json' },
        body: opts.body ? (form ? opts.body : JSON.stringify(opts.body)) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { }
    if (!res.ok) throw new Error((data && data.message) || res.statusText);
    return data;
}
function toast(msg, bad) {
    const t = $('#toast');
    t.textContent = msg; t.className = bad ? 'bad' : ''; t.style.display = 'block';
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.style.display = 'none'), 4200);
}
async function run(btn, fn) {
    if (btn) btn.disabled = true;
    try { await fn(); } catch (e) { toast(e.message, true); } finally { if (btn) btn.disabled = false; }
}
async function ensureFounders() {
    if (Object.keys(S.founders).length) return;
    (await api('/founders')).forEach((f) => (S.founders[f._id] = f));
}

function setUser(u) {
    S.user = u; S.matches = null; S.email = null;
    try { localStorage.setItem('userId', u._id); } catch { }
    S.step = 1; render();
}
function nav() {
    const items = [['Your profile', 1, true], ['People to contact', 2, !!S.user], ['Email', 3, !!S.email], ['Tracking', 4, !!S.user]];
    $('#nav').innerHTML = items.map(([label, n, on]) =>
        `<button data-act="step" data-n="${n}" ${on ? '' : 'disabled'} ${S.step === n ? 'aria-current="step"' : ''}><b>${n}</b>${label}</button>`).join('');
    $('#who').innerHTML = S.user ? `Signed in as <b>${esc(S.user.name)}</b><br>${esc(S.user.email || '')}` : 'No profile yet.';
}
function render() { nav(); ({ 1: viewProfile, 2: viewMatches, 3: viewEmail, 4: viewTracking })[S.step](); }

/* 1. Profile */
function viewProfile() {
    const u = S.user;
    const empty = u && !u.universities.length && !u.companies.length && !u.skills.length && !u.interests.length;
    $('#app').innerHTML = `
    <h2>Tell us about you</h2>
    <p class="lead">Upload a CV or write a short profile. We match you with founders using your education, past companies, skills and interests.</p>
    <div class="two">
      <section>
        <h3>Upload a CV</h3>
        <p class="muted">PDF with selectable text, up to 5 MB.</p>
        <input type="file" id="cv" accept="application/pdf" aria-label="CV file">
        <button class="btn" data-act="cv">Read my CV</button>
      </section>
      <section>
        <h3>Or write a short profile</h3>
        <label>Name<input id="f_name" autocomplete="name"></label>
        <label>Email (optional)<input id="f_email" type="email" autocomplete="email"></label>
        <label>Universities<input id="f_uni" placeholder="iit delhi, cairo university"></label>
        <label>Past companies<input id="f_co" placeholder="flipkart, itc"></label>
        <label>Skills<input id="f_sk" placeholder="node.js, mongodb"></label>
        <label>Interests<input id="f_in" placeholder="fintech, ai"></label>
        <button class="btn" data-act="form">Save profile</button>
      </section>
    </div>
    ${u ? `<section class="summary">
      <h3>${esc(u.name)}</h3>
      <dl>
        <dt>Universities</dt><dd>${tags(u.universities)}</dd>
        <dt>Past companies</dt><dd>${tags(u.companies)}</dd>
        <dt>Skills</dt><dd>${tags(u.skills)}</dd>
        <dt>Interests</dt><dd>${tags(u.interests)}</dd>
      </dl>
      ${empty ? '<p class="notice">We found no education, companies, skills or interests. Use the form to add some, or matching will have nothing to compare.</p>' : ''}
      <div class="bar"><button class="btn" data-act="find">Find people to contact</button><button class="ghost" data-act="switch">Start over</button></div>
    </section>` : ''}`;
}

/* 2. Matches */
async function openMatches() {
    S.matches = await api('/matches/' + S.user._id);
    S.step = 2; render();
}
function whyLines(m) {
    const w = [];
    if (m.match.sharedCompanies.length) w.push(`You both worked at ${list(m.match.sharedCompanies)}`);
    if (m.match.sharedUniversities.length) w.push(`You both studied at ${list(m.match.sharedUniversities)}`);
    if (m.founder.domain && (S.user.interests || []).includes(m.founder.domain)) w.push(`You are interested in ${pretty(m.founder.domain)}, which is their field`);
    if (m.match.sharedSkills.length) w.push(`Shared skills: ${list(m.match.sharedSkills)}`);
    if (m.match.sharedInterests.length) w.push(`Shared interests: ${list(m.match.sharedInterests)}`);
    return w;
}
function viewMatches() {
    const ms = S.matches || [];
    const max = Math.max(1, ...ms.map((m) => m.match.score));
    $('#app').innerHTML = `
    <h2>People to contact</h2>
    <p class="lead">Ranked by what you have in common. Companies count most, then universities, then field, skills and interests.</p>
    ${ms.length ? `<ul class="list">${ms.map((m) => `
      <li class="row">
        <div class="score" title="Match score"><b>${m.match.score}</b><span>points</span><i style="width:${Math.round((m.match.score / max) * 100)}%"></i></div>
        <div>
          <h3>${esc(m.founder.name)}</h3>
          <p class="muted">${esc(m.founder.role || 'Founder')} at ${esc(m.founder.company)}${m.founder.companyCity ? ', ' + esc(m.founder.companyCity) : ''}</p>
          <ul class="why">${whyLines(m).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        </div>
        <div class="act">
          <button class="ghost" data-act="view" data-id="${m.founder._id}">View profile</button>
          <button class="btn" data-act="mail" data-id="${m.founder._id}">Write email</button>
        </div>
      </li>`).join('')}</ul>`
            : `<p class="notice">Nobody in the database shares anything with your profile yet. Go back and add universities, past companies or interests such as fintech or ai.</p>`}`;
}
async function openProfile(id) {
    const f = await api('/founders/' + id);
    $('#dlg').innerHTML = `
    <h3>${esc(f.name)}</h3>
    <p class="muted">${esc(f.role || 'Founder')} at ${esc(f.company)}${f.companyCity ? ', ' + esc(f.companyCity) : ''}</p>
    <dl>
      <dt>Field</dt><dd>${esc(pretty(f.domain || 'Not listed'))}</dd>
      <dt>Studied at</dt><dd>${tags(f.universities)}</dd>
      <dt>Worked at</dt><dd>${tags(f.companies)}</dd>
      <dt>Interests</dt><dd>${tags(f.interests)}</dd>
      <dt>Why this startup</dt><dd>${f.whyInteresting ? esc(f.whyInteresting) : '<span class="muted">No note added yet</span>'}</dd>
      <dt>Likely email</dt><dd>${f.emailGuess ? esc(f.emailGuess) : '<span class="muted">No domain on file</span>'}<br><span class="muted">${esc(MX[f.emailStatus] || MX.unknown)}</span></dd>
      <dt>Sources</dt><dd>${(f.sources || []).map((s) => `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">${esc(new URL(s).hostname)}</a>`).join('<br>') || '<span class="muted">None</span>'}</dd>
      <dt>Last checked</dt><dd>${esc(f.lastVerifiedAt || 'Not recorded')}</dd>
    </dl>
    <div class="bar"><button class="btn" data-act="mail" data-id="${f._id}">Write email</button><button class="ghost" data-act="close">Close</button></div>`;
    $('#dlg').showModal();
}

/* 3. Email */
async function writeEmail(founderId) {
    const all = await api('/emails?userId=' + S.user._id);
    let e = all.find((x) => String(x.founderId) === String(founderId));
    if (!e) e = await api('/emails/generate', { method: 'POST', body: { userId: S.user._id, founderId } });
    S.email = e; S.step = 3;
    await ensureFounders();
    if ($('#dlg').open) $('#dlg').close();
    render();
}
function viewEmail() {
    const e = S.email;
    if (!e) { $('#app').innerHTML = '<h2>Email</h2><p class="notice">Pick a person first, then choose Write email.</p>'; return; }
    const f = S.founders[e.founderId] || {};
    const locked = e.status !== 'draft';
    const url = S.preview[e._id];
    $('#app').innerHTML = `
    <h2>Review your email</h2>
    <p class="lead">To ${esc(f.name || 'the founder')}, ${esc(f.role || 'Founder')} at ${esc(f.company || '')}. Every line comes from something you really share.</p>
    <p class="notice">Test mode: sending delivers to a sandbox inbox. Nothing reaches the founder.</p>
    ${e.reasons && e.reasons.length ? `<p class="muted">Built from</p><p>${e.reasons.map((r) => `<span class="tag">${esc(r)}</span>`).join('')}</p>` : ''}
    <label>Subject<input id="subj" value="${esc(e.subject)}" ${locked ? 'readonly' : ''}></label>
    <label>Message<textarea id="body" ${locked ? 'readonly' : ''}>${esc(e.body)}</textarea></label>
    <div class="bar">
      ${locked
            ? `<span class="tag">${STATUS[e.status]}</span>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open the test message</a>` : ''}<button class="ghost" data-act="step" data-n="4">Go to tracking</button>`
            : `<button class="ghost" data-act="save">Save changes</button><button class="btn" data-act="send">Send test email</button>`}
    </div>`;
}
async function saveDraft() {
    S.email = await api('/emails/' + S.email._id, { method: 'PATCH', body: { subject: $('#subj').value, body: $('#body').value } });
}

/* 4. Tracking */
async function viewTracking() {
    $('#app').innerHTML = '<h2>Tracking</h2><p class="muted">Loading your emails...</p>';
    await ensureFounders();
    const mails = await api('/emails?userId=' + S.user._id);
    if (S.step !== 4) return;
    const count = (s) => mails.filter((m) => m.status === s).length;
    $('#app').innerHTML = `
    <h2>Tracking</h2>
    <p class="lead">${mails.length ? `${count('draft')} drafts, ${count('sent')} sent, ${count('replied')} replied, ${count('no_response')} with no response.` : ''}</p>
    ${mails.length ? `<div class="tablewrap"><table>
      <thead><tr><th>Founder</th><th>Subject</th><th>Sent</th><th>Status</th><th></th></tr></thead>
      <tbody>${mails.map((m) => {
        const f = S.founders[m.founderId] || {};
        return `<tr><td><b>${esc(f.name || 'Unknown')}</b><br><span class="muted">${esc(f.company || '')}</span></td>
          <td>${esc(m.subject)}</td>
          <td>${m.sentAt ? new Date(m.sentAt).toLocaleDateString() : '<span class="muted">Not sent</span>'}</td>
          <td><select data-status="${m._id}" aria-label="Status for ${esc(f.name || 'email')}">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${m.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
          <td><button class="ghost" data-act="open" data-id="${m._id}">Open</button></td></tr>`;
    }).join('')}</tbody></table></div>`
            : '<p class="notice">You have not written any emails yet. Find people to contact and choose Write email.</p>'}`;
    S.mails = mails;
}

/* Events */
const H = {
    step: async (t) => {
        const n = +t.dataset.n;
        if (n === 2 && S.matches === null) return openMatches();
        S.step = n; render();
    },
    cv: (t) => run(t, async () => {
        const file = $('#cv').files[0];
        if (!file) throw new Error('Choose a PDF first.');
        const fd = new FormData(); fd.append('cv', file);
        setUser(await api('/cv', { method: 'POST', body: fd }));
        toast('CV read. Check what we found.');
    }),
    form: (t) => run(t, async () => {
        const name = $('#f_name').value.trim();
        if (!name) throw new Error('Add your name.');
        const email = $('#f_email').value.trim();
        setUser(await api('/users', {
            method: 'POST', body: {
                name, email: email || undefined, source: 'form',
                universities: csv($('#f_uni').value), companies: csv($('#f_co').value),
                skills: csv($('#f_sk').value), interests: csv($('#f_in').value)
            }
        }));
    }),
    find: (t) => run(t, openMatches),
    switch: () => { try { localStorage.removeItem('userId'); } catch { } S.user = null; S.matches = null; S.email = null; render(); },
    view: (t) => run(t, () => openProfile(t.dataset.id)),
    mail: (t) => run(t, () => writeEmail(t.dataset.id)),
    close: () => $('#dlg').close(),
    save: (t) => run(t, async () => { await saveDraft(); toast('Changes saved.'); }),
    send: (t) => run(t, async () => {
        await saveDraft();
        const r = await api('/emails/' + S.email._id + '/send', { method: 'POST' });
        S.email = r.email; S.preview[r.email._id] = r.previewUrl;
        toast('Test email sent.'); render();
    }),
    open: (t) => { S.email = (S.mails || []).find((m) => m._id === t.dataset.id); S.step = 3; render(); },
};
document.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t && H[t.dataset.act]) H[t.dataset.act](t); });
document.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-status]');
    if (!sel) return;
    run(sel, async () => { await api('/emails/' + sel.dataset.status + '/status', { method: 'PATCH', body: { status: sel.value } }); toast('Status updated.'); });
});

/* Start */
(async () => {
    try {
        const id = localStorage.getItem('userId');
        if (id) S.user = await api('/users/' + id);
    } catch { try { localStorage.removeItem('userId'); } catch { } }
    render();
})();