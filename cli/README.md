# atellix-ui

CLI for the [AtellixUI](https://atellix-ui.vercel.app) component library — browse and install React components into your project.

## Install

```bash
npx atellix-ui list          # browse all components
npx atellix-ui add button    # install a component
npx atellix-ui init          # scaffold components.json
```

Or link globally:

```bash
npm i -g atellix-ui
atellix list
atellix add data-table
```

## Commands

| Command | Description |
|---|---|
| `atellix init` | Create `components.json` with registry config |
| `atellix list` | List all available components |
| `atellix add <name>` | Copy a component's source into `src/components/ui/` |
| `atellix add <name> --key ATX-...` | Install a premium component with a license key |

**Premium components** (tier 2 — motion effects, advanced widgets) require a license key from [your account page](https://atellix-ui.vercel.app/account). Free components install without a key. Set `ATELLIX_LICENSE` once to skip `--key` on every install.

## Configuration

Set the registry API base URL if self-hosting:

```bash
ATELLIX_API=https://your-registry.example.com atellix list
```

## Links

- Website: https://atellix-ui.vercel.app
- Docs: https://atellix-ui.vercel.app/docs

---

## Maintainer notes (remove before publishing README publicly)

- [ ] **CLI still defaults to `http://localhost:5000`** in `index.js` — strangers running `npx atellix-ui add <name>` hit their own localhost and fail. Update the default `API` constant to the deployed backend URL (e.g. `https://<backend>.onrender.com`) once Backend is deployed, then `npm version patch && npm publish`.
- [ ] `package.json` has `files: ["index.js"]` which excluded this README from the 0.1.0 tarball — add `"README.md"` to `files` (or remove `files` entirely) before the next publish.
- [ ] Republish checklist: `npm version patch` → `npm publish` (will prompt for 2FA code).
- [ ] **Razorpay keys needed** — code is wired (`/api/orders/razorpay/*` + webhook), but add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` to `Backend/.env` from dashboard.razorpay.com before real payments work.
- [ ] **Backend not deployed** — site frontend is on Vercel but API is localhost-only. Deploy Backend (Render/Railway) with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `RAZORPAY_*`, `MAILTRAP_*`, `ADMIN_EMAILS`.
- [ ] **Webhook URL for production** — Razorpay Dashboard → Webhooks → `https://<backend>/api/webhooks/razorpay`, event `payment.captured`.
- [x] ~~Premium gating client-side only~~ — **FIXED**: `/r/:name.json` now returns 402/403 server-side for tier-2 components without a verified license key.
- [ ] **License keys aren't bound to products** — one key unlocks all premium. Add `productId` to license items if per-product keys needed.
- [ ] **No email verification on signup** — anyone can register with any email.
- [x] ~~Simulated payments~~ — **FIXED**: Razorpay Checkout flow implemented (create → checkout.js → verify → license key issued only after payment).
