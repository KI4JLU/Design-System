// Keeps the planning issues in KI4JLU/Atlas and their board status in step
// with this repo's pull requests. Called from .github/workflows/atlas-board-sync.yml.
//
// A PR names its planning issue in its body:
//   Closes KI4JLU/Atlas#123   last PR of the issue; closes it once it lands
//   Refs KI4JLU/Atlas#123     partial work; status only
//
// Status, computed from every open PR that names the issue (found through the
// issue's cross-reference timeline, which is live, unlike search):
//   a non-draft PR on its repo's default branch, no changes requested -> In review
//   any other open PR (draft, stacked on a feature branch, changes requested) -> In progress
//   no open PR, and the triggering PR was closed unmerged or dropped the ref
//     -> Todo, if the card was In progress or In review
//   no open PR otherwise -> left as it is
//
// Trust: only PRs from this repo's branches or by org members and collaborators
// count. A fork PR by anyone else changes nothing until a maintainer merges it,
// so outsiders can't move cards or probe the private board through the logs.
//
// Closing: GitHub's own closing keywords only fire for PRs into the default
// branch. A stacked PR merged into a feature branch reaches the default branch
// later, inside another PR's merge. When a PR merges into the default branch,
// this script collects every PR whose merge or squash commit it carries and
// closes the issues those PRs say they close. Closing an issue also closes its
// parent epic once every sub-issue is closed. The board's own "Item closed"
// workflow then moves the cards to Done.
//
// Issue status: GitHub keeps a status on the issue itself (the org's planning
// statuses, shown on the cards) apart from the board's Status field. The web UI
// sets both when a card moves; the API does not, so setStatus writes both.
//
// Logs carry issue and PR numbers only, never Atlas titles: this repo's
// Action logs are public and Atlas is private.

'use strict';

const ATLAS = { owner: 'KI4JLU', repo: 'Atlas' };
const ORG = ATLAS.owner;
const PROJECT_NUMBER = Number(process.env.ATLAS_PROJECT_NUMBER || 1);
const STATUS_IN_PROGRESS = process.env.STATUS_IN_PROGRESS || 'In progress';
const STATUS_IN_REVIEW = process.env.STATUS_IN_REVIEW || 'In review';
const STATUS_TODO = process.env.STATUS_TODO || 'Todo';
const TRUSTED_ASSOCIATIONS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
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

// A PR from a branch of this repo (pushing one needs write access) or by an
// org member or collaborator. `p` is a REST or a GraphQL PR.
function trusted(p, repoFullName) {
  const head = p.head?.repo?.full_name ?? p.headRepository?.nameWithOwner;
  if (head && head === repoFullName) return true;
  return TRUSTED_ASSOCIATIONS.has(p.author_association ?? p.authorAssociation);
}

// Every PR that lands with `pr`: `pr` itself plus each PR merged into the
// branch `pr` brings in, however deep the stack. Found two ways: PRs merged
// into `pr`'s head branch (and theirs, recursively; covers rebase merges) and
// merge or squash commit subjects naming a PR. Either way the PR's merge commit
// must be among `pr`'s commits.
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
  const branches = [pr.head.ref];
  const seenBranches = new Set(branches);
  while (branches.length > 0 && seenBranches.size <= 50) {
    const base = branches.shift();
    const stacked = await github.paginate(github.rest.pulls.list, {
      owner,
      repo,
      state: 'closed',
      base,
      per_page: 100,
    });
    for (const p of stacked) {
      if (!p.merged_at || !shas.has(p.merge_commit_sha)) continue;
      candidates.add(p.number);
      if (p.head.repo?.full_name === `${owner}/${repo}` && !seenBranches.has(p.head.ref)) {
        seenBranches.add(p.head.ref);
        branches.push(p.head.ref);
      }
    }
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
  id number state isDraft baseRefName reviewDecision body authorAssociation
  headRepository { nameWithOwner }
  repository { nameWithOwner defaultBranchRef { name } }`;

class Atlas {
  constructor(github, core, repoFullName) {
    this.github = github;
    this.core = core;
    this.repoFullName = repoFullName;
    this.board = null;
    this.planningStatuses = undefined;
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

  // The org's issue statuses, or null when this token can't read them: the
  // board then still moves, the cards just keep their old status pill.
  async issueStatuses() {
    if (this.planningStatuses !== undefined) return this.planningStatuses;
    try {
      const { organization } = await this.github.graphql(
        `query($org: String!) { organization(login: $org) { planningStatuses(first: 50) { nodes { id name } } } }`,
        { org: ORG },
      );
      this.planningStatuses = organization?.planningStatuses?.nodes ?? null;
    } catch (e) {
      this.core.warning(`issue statuses not readable, only the board is updated: ${e.message}`);
      this.planningStatuses = null;
    }
    return this.planningStatuses;
  }

  async setIssueStatus(issue, name) {
    const statuses = await this.issueStatuses();
    if (!statuses) return;
    const status = statuses.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (!status) return this.core.warning(`issue status "${name}" not found in ${ORG}`);
    if (issue.status?.id === status.id) return;
    const change = `Atlas#${issue.number} issue status: ${issue.status?.name ?? 'none'} -> ${status.name}`;
    if (DRY_RUN) return this.core.info(`[dry run] ${change}`);
    try {
      await this.github.graphql(
        `mutation($issue: ID!, $status: ID!) {
          setIssueStatus(input: { issueId: $issue, statusId: $status }) { clientMutationId }
        }`,
        { issue: issue.id, status: status.id },
      );
      this.core.info(change);
    } catch (e) {
      this.core.warning(`Atlas#${issue.number}: issue status not set: ${e.message}`);
    }
  }

  async issue(number) {
    const { repository } = await this.github.graphql(
      `query($owner: String!, $repo: String!, $number: Int!) {
        repository(owner: $owner, name: $repo) {
          issue(number: $number) {
            id number state
            status { id name }
            parent { number state repository { nameWithOwner } }
            subIssuesSummary { total completed }
            timelineItems(last: 100, itemTypes: [CROSS_REFERENCED_EVENT]) {
              totalCount
              nodes { ... on CrossReferencedEvent { source { ... on PullRequest { ${PR_FIELDS} } } } }
            }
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

  // Open, trusted PRs that name the issue, read live from its cross-reference
  // timeline. `current` is the PR that triggered the run: it counts even if its
  // reference was added a moment ago.
  async openPullsFor(issue, current) {
    const byId = new Map();
    for (const e of issue.timelineItems?.nodes ?? []) if (e?.source?.id) byId.set(e.source.id, e.source);
    if (current) byId.set(current.id, current);
    return [...byId.values()].filter(
      (p) =>
        p.state === 'OPEN' &&
        p.repository.nameWithOwner.startsWith(`${ORG}/`) &&
        trusted(p, p.repository.nameWithOwner) &&
        parseRefs(p.body).has(issue.number),
    );
  }

  async pull(nodeId) {
    const { node } = await this.github.graphql(
      `query($id: ID!) { node(id: $id) { ... on PullRequest { ${PR_FIELDS} } } }`,
      { id: nodeId },
    );
    return node;
  }

  // `abandoned`: the triggering PR was closed unmerged or no longer names the issue.
  async refreshStatus(number, current, abandoned) {
    if (this.closed.has(number)) return;
    const issue = await this.issue(number);
    if (!issue) return this.core.warning(`Atlas#${number} not found`);
    if (issue.state !== 'OPEN') return this.core.info(`Atlas#${number} is closed, status unchanged`);

    const pulls = await this.openPullsFor(issue, current);
    if (pulls.length === 0) {
      const board = await this.project();
      const status = issue.projectItems.nodes.find((i) => i.project.id === board.id)?.status?.name;
      const ours = [STATUS_IN_PROGRESS, STATUS_IN_REVIEW].some((s) => s.toLowerCase() === status?.toLowerCase());
      const timeline = issue.timelineItems;
      const truncated = (timeline?.totalCount ?? 0) > (timeline?.nodes?.length ?? 0);
      if (abandoned && ours && truncated) {
        return this.core.warning(`Atlas#${number}: 100+ references, an older open PR may be missed, status unchanged`);
      }
      if (abandoned && ours) {
        // Todo is not a status this script otherwise needs: a board without it
        // only gets a warning.
        return this.setStatus(issue, STATUS_TODO).catch((e) => this.core.warning(e.message));
      }
      return this.core.info(`Atlas#${number}: no open PR, status unchanged`);
    }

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

    await this.setIssueStatus(issue, option.name);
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
    if (!epic) return this.core.warning(`Atlas#${parent.number} (epic of Atlas#${closedChild}) not readable`);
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
  const merged = context.payload.action === 'closed' && payloadPr.merged;
  // An untrusted PR acts only once a maintainer merges it. Log nothing about
  // Atlas for it: the logs are public.
  if (!merged && !trusted(payloadPr, `${owner}/${repo}`)) {
    return core.info(`#${payloadPr.number} is from outside the team, nothing to do before it is merged`);
  }
  const atlas = new Atlas(github, core, `${owner}/${repo}`);
  if (DRY_RUN) core.info('Dry run: nothing is written to Atlas or the board');

  const refs = parseRefs(payloadPr.body);
  const touched = new Set(refs.keys());
  // A ref removed from the body still needs its status recomputed.
  const before = context.payload.changes?.body?.from;
  const dropped = new Set();
  if (before != null) {
    for (const n of parseRefs(before).keys()) {
      touched.add(n);
      if (!refs.has(n)) dropped.add(n);
    }
  }
  const closedUnmerged = context.payload.action === 'closed' && !payloadPr.merged;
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
  for (const number of touched) await atlas.refreshStatus(number, current, closedUnmerged || dropped.has(number));
};

module.exports.parseRefs = parseRefs;
module.exports.trusted = trusted;
