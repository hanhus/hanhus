import fs from 'node:fs'
const { username } = JSON.parse(fs.readFileSync('profile/config.json'))
const token = process.env.GITHUB_TOKEN
if (!token || !username) {
  console.log(
    !token
      ? 'No GITHUB_TOKEN. Skipping GitHub fetch.'
      : 'Set username in profile/config.json to fetch real data.',
  )
  process.exit(0)
}
async function query(fields, after = null, repo = null) {
  const body = JSON.stringify({
    query:
      'query($login:String!,$after:String' +
      (repo ? ', $repo:String!' : '') +
      '){user(login:$login){' +
      fields +
      '}}',
    variables: { login: username, after, repo },
  })
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + token,
      'content-type': 'application/json',
    },
    body,
  })
  if (!res.ok) throw Error('GitHub HTTP ' + res.status)
  const result = await res.json()
  if (result.errors || !result.data?.user)
    throw Error(JSON.stringify(result.errors || 'Unknown GitHub user'))
  return result.data.user
}
const lang = 'edges{size node{name}} pageInfo{hasNextPage endCursor}'
const fields = `followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}
 repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER],orderBy:{field:NAME,direction:ASC}){
 totalCount pageInfo{hasNextPage endCursor} nodes{name stargazerCount isFork languages(first:100){${lang}}}}`
const data = { username, stars: 0, languages: {} }
let cursor = null
do {
  const {
    followers,
    contributionsCollection: c,
    repositories: r,
  } = await query(fields, cursor)
  Object.assign(data, {
    followers: followers.totalCount,
    repos: r.totalCount,
    commits: c.totalCommitContributions,
    prs: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    days: c.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => [
        d.date,
        d.contributionCount,
        [
          'NONE',
          'FIRST_QUARTILE',
          'SECOND_QUARTILE',
          'THIRD_QUARTILE',
          'FOURTH_QUARTILE',
        ].indexOf(d.contributionLevel),
      ]),
    ),
  })
  for (const repo of r.nodes) {
    data.stars += repo.stargazerCount
    if (repo.isFork) continue
    let page = repo.languages
    while (page) {
      for (const { node, size } of page.edges)
        data.languages[node.name] = (data.languages[node.name] || 0) + size
      page = page.pageInfo.hasNextPage
        ? (
            await query(
              `repository(name:$repo){languages(first:100,after:$after){${lang}}}`,
              page.pageInfo.endCursor,
              repo.name,
            )
          ).repository.languages
        : null
    }
  }
  cursor = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null
} while (cursor)
fs.mkdirSync('profile/data', { recursive: true })
fs.writeFileSync('profile/data/github.json', JSON.stringify(data, null, 2))
