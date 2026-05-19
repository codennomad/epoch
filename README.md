# Epoch — Temporal Knowledge Base

> A zero-knowledge second brain where knowledge has a confidence score that decays over time.

Unlike Notion or Obsidian, Epoch treats information as something that **ages and needs review**. A tech fact saved today will have lower confidence in 6 months. A philosophical principle holds for years. Personal experiences never decay.

**Live:** [epoch.codennomad.com](https://epoch.codennomad.com)

---

## Core Concept

Each note has a **confidence score** (0–100%) that decays exponentially based on its category:

| Category | Half-life | Use case |
|---|---|---|
| Finance | 90 days | Market trends, prices, regulations |
| Technology | 180 days | Libraries, best practices, tools |
| Science | 365 days | Research findings, papers |
| Principles | 3 years | Engineering and design principles |
| Philosophy | 5 years | Mental models, frameworks |
| Personal | Never | Experiences, memories, decisions |

Formula: `confidence = initialConfidence × e^(−ln2 / halfLife × daysSinceReview)`

When confidence drops below 50%, the note enters the **review queue**. Confirming a note resets its confidence to 100% and restarts the decay clock.

---

## Features

- **Dashboard** — stats, average vault confidence, urgent review queue
- **Note editor** — markdown with live preview, evidence links between notes
- **Knowledge graph** — D3 force-directed graph; nodes colored by confidence, edges show evidence relationships (supports / contradicts)
- **Review queue** — sorted by urgency; confirm to reset decay
- **Settings** — change PIN, auto-lock timer, export vault, destroy vault

---

## Security Architecture

All data is encrypted client-side before any storage operation. The server never sees plaintext.

```
PIN → PBKDF2 (SHA-256, 210,000 iterations) → AES-256-GCM key
                                            → HMAC-SHA256 key (integrity)

Vault → AES-256-GCM encrypt → localStorage (ciphertext only)
     → HMAC-SHA256 sign → stored alongside ciphertext

On unlock: HMAC verified BEFORE decrypt attempt
           → detects localStorage tampering before key exposure
```

### Threat model coverage

| Threat | Mitigation |
|---|---|
| XSS via note content | DOMPurify sanitizes all rendered markdown; `script`, `iframe`, `onerror`, `javascript:` all blocked |
| Brute-force PIN | Lockout after 5 failed attempts; exponential backoff (30s → 60s → 120s…) |
| localStorage tampering | HMAC-SHA256 integrity check; tampered vault throws before decrypt |
| Wrong PIN | AES-GCM authentication tag rejection; HMAC mismatch |
| Clickjacking | `X-Frame-Options: DENY` |
| Content injection | CSP: `object-src 'none'`, `form-action 'self'`, `base-uri 'self'` |
| Prototype pollution | Safe JSON parse; sanitized inputs |
| Timing attacks | `crypto.subtle.verify` (constant-time HMAC comparison) |
| Idle session | Auto-lock after configurable inactivity period (default: 5 min) |

---

## Stack

```
Frontend     React 19 · TypeScript · Vite 8 · Tailwind CSS 4
State        Zustand 5
Routing      React Router 7
Graph        D3 v7 (force simulation, SVG)
Markdown     marked 18 + DOMPurify 3
Crypto       Web Crypto API (AES-256-GCM, PBKDF2, HMAC-SHA256)
Icons        Lucide React
IDs          nanoid
```

---

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

**First run:** vault doesn't exist → PIN setup screen. Choose a 4–8 digit PIN.

> PIN never leaves the device. It is used only to derive the AES key via PBKDF2.

---

## Deploy

Static SPA served via `nginx:alpine` container under Traefik on `codennomad.com` infrastructure.

```bash
node ssh-deploy-mcp/deploy_epoch.mjs
```

See [`ssh-deploy-mcp/DOMAINS.md`](../ssh-deploy-mcp/DOMAINS.md) for infrastructure details.

---

## Running the Penetration Test Suite

Open browser console at `localhost:5173` and run:

```js
import('/src/lib/pentest.ts').then(m => m.runAll())
```

Tests cover: XSS (8 payloads), brute-force lockout, PIN validation, AES-256-GCM roundtrip, HMAC tampering detection, CSP headers, prototype pollution, storage sanitization.

---

## License

MIT
