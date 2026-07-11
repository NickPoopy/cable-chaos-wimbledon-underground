# Security Policy

## Scope

Cable Chaos is a fully client-side, static web game. It has **no backend, no
network calls, and no user accounts**. The only data it stores is local gameplay
progress in the browser's `localStorage`.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | ✅        |

## Reporting a vulnerability

If you believe you've found a security issue (e.g. a dependency vulnerability, a
way to break out of the sandbox, or a supply-chain concern):

1. **Do not** open a public issue for anything exploitable.
2. Use **GitHub Security Advisories** ("Report a vulnerability") on this
   repository, or contact the maintainers privately.
3. Include a description, reproduction steps, and impact assessment.

We aim to acknowledge reports within 5 business days.

## Hardening measures

- Dependencies are monitored by **Dependabot** and audited in CI (`npm audit`).
- No secrets are stored in the repository; deployment uses GitHub-provided
  Pages credentials only.
- Save data is validated and defensively parsed (`SaveManager`), so a corrupt or
  tampered `localStorage` blob cannot crash the game.
