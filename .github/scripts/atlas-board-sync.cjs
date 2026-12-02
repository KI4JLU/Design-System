// Keeps the planning issues in KI4JLU/Atlas and their board status in step
// with this repo's pull requests. Called from .github/workflows/atlas-board-sync.yml.
//
// A PR names its planning issue in its body:
//   Closes KI4JLU/Atlas#123   last PR of the issue; closes it once it lands
//   Refs KI4JLU/Atlas#123     partial work; status only
//
// Status, computed from every open PR in the org that names the issue:
//   a non-draft PR on its repo's default branch, no changes requested -> In review
//   any other open PR (draft, stacked on a feature branch, changes requested) -> In progress
//   no open PR -> left as it is
//
// Closing: GitHub's own closing keywords only fire for PRs into the default
// branch. A stacked PR merged into a feature branch reaches the default branch
// later, inside another PR's merge. When a PR merges into the default branch,
// this script collects every PR whose merge or squash commit it carries and
// closes the issues those PRs say they close. Closing an issue also closes its
// parent epic once every sub-issue is closed. The board's own "Item closed"
// workflow then moves the cards to Done.
//
// Logs carry issue and PR numbers only, never Atlas titles: this repo's
// Action logs are public and Atlas is private.

'use strict';

const ATLAS = { owner: 'KI4JLU', repo: 'Atlas' };
const ORG = ATLAS.owner;
const PROJECT_NUMBER = Number(process.env.ATLAS_PROJECT_NUMBER || 1);
const STATUS_IN_PROGRESS = process.env.STATUS_IN_PROGRESS || 'In progress';
const STATUS_IN_REVIEW = process.env.STATUS_IN_REVIEW || 'In review';
const DRY_RUN = process.env.DRY_RUN === 'true';

const REF_RE =
  /\b(close[sd]?|fix(?:e[sd])?|resolve[sd]?|refs?)\b:?\s+(?:KI4JLU\/Atlas#|https:\/\/github\.com\/KI4JLU\/Atlas\/issues\/)(\d+)\b/gi;

// Atlas issue number -> true if some line closes it, false if it only refers to it.
function parseRefs(body) {
  const refs = new Map();
  const text = (body || '').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of text.matchAll(REF_RE)) {
    const n = Number(m[2]);
    const closing = !/^refs?$/i.test(m[1]);
    refs.set(n, refs.get(n) === true || closing);
  }
  return refs;
}

// Every PR that lands with `pr`: `pr` itself plus each PR merged (merge or
// squash commit) into the branch `pr` brings in, however deep the stack.
async function landedPulls(github, core, owner, repo, pr) {
  const commits = await github.paginate(github.rest.pulls.listCommits, {
    owner,
    repo,
    pull_number: pr.number,
    per_page: 100,
  });
  if (commits.length >= 250) {
    core.warning(`#${pr.number} has 250+ commits; the API lists only 250, stacked PRs beyond that are missed`);
  }
  const shas = new Set(commits.map((c) => c.sha));
  const candidates = new Set();
  for (const c of commits) {
    const subject = c.commit.message.split('\n')[0];
    const merge = subject.match(/^Merge pull request #(\d+) from /);
    if (merge) candidates.add(Number(merge[1]));
    const squash = subject.match(/\(#(\d+)\)$/);
    if (squash) candidates.add(Number(squash[1]));
  }
  candidates.delete(pr.number);

  const landed = [pr];
  for (const number of candidates) {
    let p;
    try {
      ({ data: p } = await github.rest.pulls.get({ owner, repo, pull_number: number }));
    } catch {
      continue;
    }
    if (p.merged && shas.has(p.merge_commit_sha)) landed.push(p);
  }
  return landed;
}

const PR_FIELDS = `
  id number state isDraft baseRefName reviewDecision body
  repository { nameWithOwner defaultBranchRef { name } }`;

class Atlas {
  constructor(github, core) {
    this.github = github;
    this.core = core;
    this.board = null;
    this.closed = new Set();
  }

  async project() {
    if (this.board) return this.board;
    const { organization } = await this.github.graphql(
      `query($org: String!, $number: Int!) {
        organization(login: $org) {
          projectV2(number: $number) {
            id
            field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } }
          }
        }
      }`,
      { org: ORG, number: PROJECT_NUMBER },
    );
    const project = organization.projectV2;
    if (!project?.field) throw new Error(`project ${PROJECT_NUMBER} or its Status field not found`);
    this.board = { id: project.id, fieldId: project.field.id, options: project.field.options };
    return this.board;
  }

  async issue(number) {
    const { repository } = await this.github.graphql(
      `query($owner: String!, $repo: String!, $number: Int!) {
        repository(owner: $owner, name: $repo) {
          issue(number: $number) {
            id number state
            parent { number state repository { nameWithOwner } }
            subIssuesSummary { total completed }
            projectItems(first: 20) {
              nodes {
                id
                project { id }
                status: fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
              }
            }
          }
        }
      }`,
      { ...ATLAS, number },
    );
    return repository?.issue ?? null;
  }

  // Open PRs anywhere in the org that name the issue. `current` is the PR
  // that triggered the run; search results can lag behind a fresh edit.
  async openPullsFor(number, current) {
    const { search } = await this.github.graphql(
      `query($q: String!) {
        search(query: $q, type: ISSUE, first: 50) { nodes { ... on PullRequest { ${PR_FIELDS} } } }
      }`,
      { q: `org:${ORG} is:pr is:open in:body "KI4JLU/Atlas" ${number}` },
    );
    const byId = new Map();
    for (const p of search.nodes) if (p?.id) byId.set(p.id, p);
    if (current) byId.set(current.id, current);
    return [...byId.values()].filter((p) => p.state === 'OPEN' && parseRefs(p.body).has(number));
  }

  async pull(nodeId) {
    const { node } = await this.github.graphql(
      `query($id: ID!) { node(id: $id) { ... on PullRequest { ${PR_FIELDS} } } }`,
      { id: nodeId },
    );
    return node;
  }

  async refreshStatus(number, current) {
    if (this.closed.has(number)) return;
    const issue = await this.issue(number);
    if (!issue) return this.core.warning(`Atlas#${number} not found`);
    if (issue.state !== 'OPEN') return this.core.info(`Atlas#${number} is closed, status unchanged`);

    const pulls = await this.openPullsFor(number, current);
    if (pulls.length === 0) return this.core.info(`Atlas#${number}: no open PR, status unchanged`);

    const ready = pulls.some(
      (p) =>
        !p.isDraft &&
        p.baseRefName === p.repository.defaultBranchRef?.name &&
        p.reviewDecision !== 'CHANGES_REQUESTED',
    );
    await this.setStatus(issue, ready ? STATUS_IN_REVIEW : STATUS_IN_PROGRESS);
  }

  async setStatus(issue, name) {
    const board = await this.project();
    const option = board.options.find((o) => o.name.toLowerCase() === name.toLowerCase());
    if (!option) throw new Error(`Status option "${name}" not found on project ${PROJECT_NUMBER}`);

    const item = issue.projectItems.nodes.find((i) => i.project.id === board.id);
    const current = item?.status?.name;
    if (current === option.name) return this.core.info(`Atlas#${issue.number}: already ${option.name}`);
    const change = `Atlas#${issue.number}: ${current ?? 'not on board'} -> ${option.name}`;
    if (DRY_RUN) return this.core.info(`[dry run] ${change}`);

    let itemId = item?.id;
    if (!itemId) {
      const added = await this.github.graphql(
        `mutation($project: ID!, $content: ID!) {
          addProjectV2ItemById(input: { projectId: $project, contentId: $content }) { item { id } }
        }`,
        { project: board.id, content: issue.id },
      );
      itemId = added.addProjectV2ItemById.item.id;
    }
    await this.github.graphql(
      `mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option }
        }) { projectV2Item { id } }
      }`,
      { project: board.id, item: itemId, field: board.fieldId, option: option.id },
    );
    this.core.info(change);
  }

  async close(number, comment) {
    const issue = await this.issue(number);
    if (!issue) return this.core.warning(`Atlas#${number} not found`);
    if (issue.state !== 'OPEN') {
      // GitHub's own keyword may have closed it first; the epic still needs a look.
      this.core.info(`Atlas#${number} already closed`);
      return this.closeParentIfDone(issue.parent, number, false);
    }
    this.closed.add(number);
    if (DRY_RUN) {
      this.core.info(`[dry run] close Atlas#${number}`);
    } else {
      await this.github.rest.issues.createComment({ ...ATLAS, issue_number: number, body: comment });
      await this.github.rest.issues.update({ ...ATLAS, issue_number: number, state: 'closed', state_reason: 'completed' });
      this.core.info(`closed Atlas#${number}`);
    }
    await this.closeParentIfDone(issue.parent, number, DRY_RUN);
  }

  // `childStillOpen`: a dry run left the child open, so count it as closed.
  async closeParentIfDone(parent, closedChild, childStillOpen) {
    if (!parent || parent.state !== 'OPEN') return;
    if (parent.repository.nameWithOwner !== `${ATLAS.owner}/${ATLAS.repo}`) return;
    const epic = await this.issue(parent.number);
    const { total, completed } = epic.subIssuesSummary;
    const done = completed + (childStillOpen ? 1 : 0);
    if (total === 0 || done < total) return;
    await this.close(parent.number, `All ${total} sub-issues are closed, last one Atlas#${closedChild}.`);
  }
}

module.exports = async ({ github, context, core }) => {
  const { owner, repo } = context.repo;
  const payloadPr = context.payload.pull_request;
  const defaultBranch = context.payload.repository.default_branch;
  const atlas = new Atlas(github, core);
  if (DRY_RUN) core.info('Dry run: nothing is written to Atlas or the board');

  const refs = parseRefs(payloadPr.body);
  const touched = new Set(refs.keys());
  // A ref removed from the body still needs its status recomputed.
  const before = context.payload.changes?.body?.from;
  if (before != null) for (const n of parseRefs(before).keys()) touched.add(n);

  const merged = context.payload.action === 'closed' && payloadPr.merged;
  if (merged && payloadPr.base.ref === defaultBranch) {
    const landed = await landedPulls(github, core, owner, repo, payloadPr);
    core.info(`#${payloadPr.number} lands ${landed.map((p) => `#${p.number}`).join(', ')}`);
    for (const p of landed) {
      for (const [number, closing] of parseRefs(p.body)) {
        touched.add(number);
        if (!closing) continue;
        const via =
          p.number === payloadPr.number
            ? `${owner}/${repo}#${p.number}`
            : `${owner}/${repo}#${p.number}, which landed in ${defaultBranch} with ${owner}/${repo}#${payloadPr.number}`;
        await atlas.close(number, `Closed by ${via}.`);
      }
    }
  } else if (merged) {
    core.info(`#${payloadPr.number} merged into ${payloadPr.base.ref}; its issues close once it reaches ${defaultBranch}`);
  }

  if (touched.size === 0) return core.info(`#${payloadPr.number} names no Atlas issue`);
  const current = await atlas.pull(payloadPr.node_id);
  for (const number of touched) await atlas.refreshStatus(number, current);
};

module.exports.parseRefs = parseRefs;
