#!/usr/bin/env node
// Free unattended sync: GitHub Actions or a local run with env credentials.
// Writes only the allowlisted view to data/accounts.json. Never posts credentials anywhere but myfxbook.com.
import fs from 'node:fs';
import path from 'node:path';
import { createProvider } from './provider.mjs';
import { normalizeAccountView, buildSnapshot, disconnectedSnapshot } from './contracts.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(ROOT, 'data', 'accounts.json');
const EMAIL = process.env.MYFXBOOK_EMAIL;
const PASSWORD = process.env.MYFXBOOK_PASSWORD;
const SOURCE_METHOD = process.env.MYFXBOOK_SOURCE_METHOD || 'ea-publisher';
const ACCOUNT_LIMIT = 10;

function daysAgo(n) {
  const d = new Date(Date.now() - n * 86400000);
  return d.toISOString().slice(0, 10);
}

// Field names only, never values: lets us see which provider keys exist without exposing account data.
function fieldNames(rows) {
  const names = new Set();
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || typeof row !== 'object') continue;
    for (const key of Object.keys(row)) names.add(key);
  }
  return [...names].sort().join(',');
}

async function run() {
  const nowUtc = new Date().toISOString();
  if (!EMAIL || !PASSWORD) {
    fs.writeFileSync(OUT, JSON.stringify(disconnectedSnapshot(
      'Myfxbook credentials are not configured. Add MYFXBOOK_EMAIL and MYFXBOOK_PASSWORD repository secrets; the scheduled sync then runs unattended.', nowUtc), null, 2) + '\n');
    console.log('no-credentials: wrote disconnected state');
    return;
  }

  const provider = createProvider();
  let session;
  try {
    session = await provider.login({ email: EMAIL, password: PASSWORD });
  } catch (error) {
    fs.writeFileSync(OUT, JSON.stringify(disconnectedSnapshot('Myfxbook sign-in failed: ' + error.message, nowUtc), null, 2) + '\n');
    console.log('auth-failed: ' + error.message);
    return;
  }

  try {
    const list = await provider.accounts(session);
    const stamp = account => Date.parse(account.lastUpdateDate) || 0;
    const provider_accounts = Array.isArray(list.accounts)
      ? [...list.accounts].sort((a, b) => stamp(b) - stamp(a)).slice(0, ACCOUNT_LIMIT)
      : [];
    const accounts = [];
    let loggedFields = false;
    for (const account of provider_accounts) {
      const [trades, orders, history, daily] = await Promise.all([
        provider.openTrades(session, account.id).then(r => r.openTrades ?? r.open_trades ?? [], () => []),
        provider.openOrders(session, account.id).then(r => r.openOrders ?? r.open_orders ?? [], () => []),
        provider.history(session, account.id).then(r => r.history ?? [], () => []),
        provider.daily(session, account.id, daysAgo(30), daysAgo(0)).then(r => r.dataDaily ?? r.daily ?? [], () => [])
      ]);
      const view = normalizeAccountView(account, {
        sourceMethod: SOURCE_METHOD,
        expectedPublisherMinutes: SOURCE_METHOD === 'ea-publisher' ? 5 : null,
        fetchedAtUtc: nowUtc,
        openTrades: trades, openOrders: orders, recentHistory: history, dailyObservations: daily
      });
      view.lastSuccessfulSyncUtc = nowUtc;
      view.possibleGap = Array.isArray(history) && history.length >= 50;
      accounts.push(view);
      if (!loggedFields) {
        loggedFields = true;
        console.log(`provider fields — history: ${fieldNames(history) || '(none)'}`);
        console.log(`provider fields — open trades: ${fieldNames(trades) || '(none)'}`);
        console.log(`provider fields — open orders: ${fieldNames(orders) || '(none)'}`);
        console.log(`provider fields — daily: ${fieldNames(daily) || '(none)'}`);
      }
    }
    fs.writeFileSync(OUT, JSON.stringify(buildSnapshot({
      state: accounts.length ? 'connected' : 'sync-error',
      sourceMethod: SOURCE_METHOD,
      accounts,
      message: accounts.length ? null : 'Sign-in succeeded but Myfxbook returned no accounts.',
      nowUtc
    }), null, 2) + '\n');
    console.log(`synced: ${accounts.length} account(s), ${accounts.reduce((n, a) => n + a.recentHistory.length, 0)} recent transactions`);
  } finally {
    await provider.logout(session);
  }
}

run().catch(error => {
  console.error('sync failed: ' + error.message);
  process.exit(1);
});
