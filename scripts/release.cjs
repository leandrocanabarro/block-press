"use strict";

const VERSION = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function parseVersion(name) {
  const match = VERSION.exec(name);
  return match && match.slice(1).map(BigInt);
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

function nextVersion(versions, labels) {
  const major = labels.includes("release:major");
  const minor = labels.includes("release:minor");
  if (versions.length === 0) return "v0.1.0";
  const latest = versions.reduce((a, b) => compareVersions(a, b) > 0 ? a : b);
  const [a, b, c] = latest;
  return major ? `v${a + 1n}.0.0` : minor ? `v${a}.${b + 1n}.0` : `v${a}.${b}.${c + 1n}`;
}

module.exports = async function release({ github, context, core }) {
  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;
  const sha = pr.merge_commit_sha;
  const marker = `Block Press release for PR #${pr.number}`;
  const labels = pr.labels.map((label) => label.name);
  let tagName;

  for (let attempt = 0; attempt < 20; attempt++) {
    const refs = await github.paginate(github.rest.git.listMatchingRefs, { owner, repo, ref: "tags/v" });
    const versions = [];
    for (const ref of refs) {
      const name = ref.ref.slice("refs/tags/".length);
      const version = parseVersion(name);
      if (!version) continue;
      versions.push(version);
      if (ref.object.type === "tag") {
        const tag = await github.rest.git.getTag({ owner, repo, tag_sha: ref.object.sha });
        if (tag.data.message === marker) {
          if (tag.data.object.sha !== sha) throw new Error(`Tag ${name} targets a different merge commit.`);
          tagName = name;
        }
      }
    }
    if (tagName) break;

    tagName = nextVersion(versions, labels);
    const tag = await github.rest.git.createTag({
      owner, repo, tag: tagName, message: marker, object: sha, type: "commit"
    });
    try {
      await github.rest.git.createRef({ owner, repo, ref: `refs/tags/${tagName}`, sha: tag.data.sha });
      break;
    } catch (error) {
      if (error.status !== 422) throw error;
      try {
        await github.rest.git.getRef({ owner, repo, ref: `tags/${tagName}` });
      } catch (refError) {
        if (refError.status === 404) throw error;
        throw refError;
      }
      tagName = undefined;
    }
  }
  if (!tagName) throw new Error("Could not reserve a release tag after 20 attempts.");

  try {
    await github.rest.repos.getReleaseByTag({ owner, repo, tag: tagName });
    core.info(`Release ${tagName} already exists.`);
    return;
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  await github.rest.repos.createRelease({
    owner, repo, tag_name: tagName, name: tagName, generate_release_notes: true
  });
  core.info(`Created release ${tagName} for PR #${pr.number}.`);
};

module.exports.nextVersion = nextVersion;
module.exports.parseVersion = parseVersion;
