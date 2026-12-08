import type { MockPage } from '../../types';

/**
 * Login form. Deliberately imperfect: "Forgot password?" is a <span> that
 * acts as a link (no href, no role), so getByRole('link') cannot see it.
 * "Sign in" also appears in the paragraph under the heading, so
 * getByText('Sign in') resolves to two elements.
 */
export const login: MockPage = {
  id: 'login',
  title: { en: 'Acme Cloud · Sign in', te: 'Acme Cloud · Sign in' },
  html: `
<header class="topbar">
  <span class="logo">Acme Cloud</span>
  <a href="#help" class="toplink">Help</a>
</header>
<main class="auth">
  <h1>Welcome back</h1>
  <p class="sub">Sign in to continue to your dashboard.</p>
  <form class="form" action="#">
    <div class="field">
      <label for="email">Email</label>
      <input id="email" type="email" placeholder="you@company.com" data-gym="email">
    </div>
    <div class="field">
      <label for="password">Password</label>
      <input id="password" type="password" data-gym="password">
    </div>
    <div class="row">
      <label class="check"><input type="checkbox" data-gym="remember"> Remember me</label>
      <span class="link" data-gym="forgot">Forgot password?</span>
    </div>
    <button type="submit" class="btn primary" data-testid="login-submit" data-gym="signin">Sign in</button>
    <button type="button" class="btn ghost" data-gym="sso">Use single sign-on</button>
  </form>
  <p class="fine">New here? <a href="#signup" data-gym="create">Create an account</a></p>
</main>
`,
  css: `
:host { font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1c2430; background: #f3f5f9; }
.topbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; background: #fff; border-bottom: 1px solid #e3e7ee; }
.logo { font-weight: 700; color: #3b5bdb; letter-spacing: .2px; }
.toplink { color: #4a5568; text-decoration: none; font-size: 14px; }
.auth { max-width: 360px; margin: 22px auto; padding: 24px 22px; background: #fff; border: 1px solid #e3e7ee; border-radius: 14px; box-shadow: 0 2px 10px rgba(20,30,60,.06); }
h1 { margin: 0 0 4px; font-size: 22px; }
.sub { margin: 0 0 18px; color: #5b6576; font-size: 14px; }
.form { display: grid; gap: 14px; }
.field { display: grid; gap: 5px; }
label { font-size: 13px; font-weight: 600; color: #333d4d; }
input[type=email], input[type=password] { font: inherit; padding: 9px 11px; border: 1px solid #c9d1dd; border-radius: 8px; background: #fbfcfe; }
.row { display: flex; justify-content: space-between; align-items: center; }
.check { display: inline-flex; gap: 7px; align-items: center; font-weight: 500; }
.link { color: #3b5bdb; font-size: 13px; cursor: pointer; }
.btn { font: inherit; font-weight: 600; padding: 10px 14px; border-radius: 8px; border: 1px solid transparent; cursor: pointer; }
.primary { background: #3b5bdb; color: #fff; }
.ghost { background: #fff; color: #3b5bdb; border-color: #c5d0f5; }
.fine { margin: 18px 0 0; text-align: center; font-size: 13px; color: #5b6576; }
.fine a { color: #3b5bdb; }
`,
};
