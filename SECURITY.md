# Security policy

## Reporting

If you find a vulnerability in the storefront customizations (`store/theme/custom-assets/`), or a credential that
was committed by mistake, report it privately through
[GitHub private vulnerability reporting](https://github.com/AhmedUKamel/redline-wear/security/advisories/new).
Do not open a public issue. Reports are acknowledged within 7 days.

## Secrets policy

- Credentials (Cloudflare API token, EasyOrders API key, and any future payment, pixel or webhook secrets) live only
  in a local `.env` file. It is gitignored, has mode 600, and is never committed. [`.env.example`](.env.example)
  lists the variable names without values.
- Files under `store/` reference secrets by variable name only (`*_env_var` fields).
- Every push and pull request is scanned with [gitleaks](https://github.com/gitleaks/gitleaks) across the full
  history ([`secret-scan.yml`](.github/workflows/secret-scan.yml)). GitHub secret scanning with push protection is
  also enabled.
- The Cloudflare account and zone IDs and the EasyOrders store, product and category UUIDs in this repo are
  identifiers, not credentials. They grant no access on their own.

## If a secret leaks

1. **Rotate it first.** Revoke the token or key at its provider and put the new one in `.env`. Then re-run the
   token and key checks in `AGENTS.md` ("Commands").
2. After that, remove it from history and force-push. Assume the old value is compromised either way, because
   forks and caches may keep it.
