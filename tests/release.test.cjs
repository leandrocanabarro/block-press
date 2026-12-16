const test = require("node:test");
const assert = require("node:assert/strict");
const release = require("../scripts/release.cjs");

const versions = (...names) => names.map(release.parseVersion);

test("chooses the initial version and increments the highest stable version", () => {
  assert.equal(release.nextVersion([], []), "v0.1.0");
  const tags = versions("v1.9.9", "v1.10.0", "v0.99.99");
  assert.equal(release.nextVersion(tags, []), "v1.10.1");
  assert.equal(release.nextVersion(tags, ["release:minor"]), "v1.11.0");
  assert.equal(release.nextVersion(tags, ["release:major", "release:minor"]), "v2.0.0");
  assert.equal(release.parseVersion("v2.0.0-rc.1"), null);
});

function fixture() {
  const refs = new Map();
  const tags = new Map();
  const releases = new Map();
  let objects = 0;
  let failRelease = false;
  const notFound = () => Object.assign(new Error("not found"), { status: 404 });
  const github = {
    async paginate() {
      return [...refs].map(([name, sha]) => ({ ref: `refs/tags/${name}`, object: { type: "tag", sha } }));
    },
    rest: {
      git: {
        listMatchingRefs() {},
        async getTag({ tag_sha }) { return { data: tags.get(tag_sha) }; },
        async createTag({ tag, message, object }) {
          const sha = `object-${++objects}`;
          tags.set(sha, { tag, message, object: { sha: object } });
          return { data: { sha } };
        },
        async createRef({ ref, sha }) {
          const name = ref.slice("refs/tags/".length);
          if (refs.has(name)) throw Object.assign(new Error("exists"), { status: 422 });
          refs.set(name, sha);
        },
        async getRef({ ref }) {
          if (!refs.has(ref.slice("tags/".length))) throw notFound();
        }
      },
      repos: {
        async getReleaseByTag({ tag }) {
          if (!releases.has(tag)) throw notFound();
          return { data: releases.get(tag) };
        },
        async createRelease(data) {
          if (failRelease) throw new Error("release failed");
          releases.set(data.tag_name, data);
        }
      }
    }
  };
  const context = (number, labels = []) => ({
    repo: { owner: "owner", repo: "repo" },
    payload: { pull_request: { number, merge_commit_sha: `commit-${number}`, labels: labels.map((name) => ({ name })) } }
  });
  return {
    github, context, refs, releases,
    failRelease(value) { failRelease = value; },
    run(number, labels) { return release({ github, context: context(number, labels), core: { info() {} } }); }
  };
}

test("creates one release per merge and reuses a tag after a failure or rerun", async () => {
  const f = fixture();
  f.failRelease(true);
  await assert.rejects(f.run(1), /release failed/);
  f.failRelease(false);
  await f.run(1);
  await f.run(1);
  await f.run(2, ["release:minor"]);
  assert.deepEqual([...f.refs.keys()], ["v0.1.0", "v0.2.0"]);
  assert.deepEqual([...f.releases.keys()], ["v0.1.0", "v0.2.0"]);
  assert.equal(f.releases.get("v0.1.0").generate_release_notes, true);
});

test("concurrent merges reserve distinct tags", async () => {
  const f = fixture();
  await Promise.all([f.run(1), f.run(2)]);
  assert.deepEqual([...f.refs.keys()].sort(), ["v0.1.0", "v0.1.1"]);
  assert.deepEqual([...f.releases.keys()].sort(), ["v0.1.0", "v0.1.1"]);
});
