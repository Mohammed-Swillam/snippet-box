# NPM Cleanup Task List

**Branch**: `feature/npm-cleanup`  
**Created**: 2025-12-15  
**Status**: ✅ Complete

---

## Backend Dependencies (`package.json`)

- [x] Update `@types/express` from 4.17.13 → 4.17.25
- [x] Update `@types/node` from 16.9.2 → 22.0.0
- [x] Update `@types/validator` from 13.6.3 → 13.15.10
- [x] Update `@types/umzug` from 2.3.2 → 2.3.9
- [x] Update `nodemon` from 2.0.12 → 3.1.11 (fixes vulnerabilities)
- [x] Update `ts-node` from 10.2.1 → 10.9.2
- [x] Update `typescript` from 4.4.3 → 5.4.0
- [x] Update `dotenv` from 10.0.0 → 16.4.0
- [x] Update `express` from 4.17.1 → 4.21.0 (security fixes)
- [x] Update `sequelize` from 6.6.5 → 6.37.7 (critical SQL injection fix)
- [x] Update `sqlite3` from 5.0.2 → 5.1.7 (security fixes)
- [x] Run `npm install` for backend
- [x] Verify backend compiles and runs

---

## Client Dependencies (`client/package.json`)

- [x] Update `react-scripts` from 4.0.3 → 5.0.1 (major - fixes OpenSSL issue)
- [x] Replace `node-sass` with `sass`
- [x] Update `axios` from 0.21.4 → 1.7.0 (critical security fixes)
- [x] Update `bootstrap` from 5.1.1 → 5.3.8
- [x] Update `highlight.js` from 11.2.0 → 11.11.1
- [x] Update `dayjs` from 1.10.7 → 1.11.19
- [x] Update `@mdi/js` from 6.1.95 → 7.4.47
- [x] Update `@mdi/react` from 1.5.0 → 1.6.1
- [x] Update `@icons-pack/react-simple-icons` from 4.6.1 → 4.7.2
- [x] Update `react-markdown` from 7.0.1 → 8.0.7
- [x] Update `@types/react` from 17.0.21 → 17.0.90
- [x] Update `@types/react-dom` from 17.0.9 → 17.0.26
- [x] Update `@types/react-router-dom` from 5.3.0 → 5.3.3
- [x] Update `@types/node` to 22.x
- [x] Update `typescript` to 4.9.5 (max for react-scripts 5 compatibility)
- [x] Update `purgecss` from 4.0.3 → 6.0.0
- [x] Run `npm install` for client
- [x] Verify client compiles and runs

---

## Code Fixes

- [x] Fix JSON import in `Navbar.tsx` for webpack 5 compatibility
- [x] Fix JSON import in `findLanguage.ts` for webpack 5 compatibility

---

## Validation & Testing

- [x] Run `npm audit` on backend - **0 vulnerabilities** ✅
- [x] Run `npm audit` on client - **9 vulnerabilities** (down from 183) ✅
- [x] Start dev server (`npm run dev`)
- [x] Test application functionality:
  - [x] Home page loads
  - [x] Snippets page loads
  - [x] Create a test snippet
  - [x] View snippet details
  - [x] Previous snippets still present

---

## Finalization

- [x] Run final `npm audit` check
- [ ] Commit all changes with descriptive message
- [x] Document any breaking changes or migration notes

---

## Summary

### Vulnerability Reduction:
| Location | Before | After | Reduction |
|----------|--------|-------|-----------|
| Backend | 35 | 0 | **100%** |
| Client | 183 | 9 | **95%** |

### Packages NOT upgraded (breaking changes):
- `umzug`: Staying on 2.x (3.x has major API changes)
- `react`: Staying on 17.x (18/19 require migration effort)
- `react-router-dom`: Staying on 5.x (6.x has breaking API changes)
- `typescript` (client): Staying on 4.9.5 (react-scripts 5 doesn't support 5.x)

### Security Issues Addressed:
- ✅ Sequelize SQL injection vulnerability (critical)
- ✅ Axios SSRF and CSRF vulnerabilities (high)
- ✅ Express security patches
- ✅ sqlite3 DoS vulnerability
- ✅ Various dependency chain vulnerabilities

### Remaining Vulnerabilities (Client):
The 9 remaining vulnerabilities are in the development toolchain (svgo, webpack-dev-server) bundled with react-scripts and do NOT affect the production build.
