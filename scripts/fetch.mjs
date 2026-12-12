// Pulls the numbers shown on the profile into data/stats.json.
// Needs GITHUB_TOKEN. Run: node scripts/fetch.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const config = JSON.parse(readFileSync(new URL('data/config.json', root), 'utf8'));
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN is not set');

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount } }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      nodes { name stargazerCount }
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'user-agent': 'profile-readme' },
  body: JSON.stringify({ query, variables: { login: config.login } }),
});
const body = await res.json();
if (!res.ok || body.errors) throw new Error(JSON.stringify(body));

const { contributionsCollection, repositories } = body.data.user;
const calendar = contributionsCollection.contributionCalendar;
const stars = Object.fromEntries(repositories.nodes.map((r) => [r.name, r.stargazerCount]));

const stats = {
  total: calendar.totalContributions,
  weeks: calendar.weeks.map((w) => w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0)),
  stars: Object.fromEntries(config.work.map((w) => [w.repo, stars[w.repo] ?? 0])),
};

writeFileSync(new URL('data/stats.json', root), JSON.stringify(stats) + '\n');
console.log(`contributions: ${stats.total}`);
