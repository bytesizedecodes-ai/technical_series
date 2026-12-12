import assert from "node:assert/strict";
import test from "node:test";
import { courseProgress, episodeSummary, scan, summaries, voiceCoverage, type Catalog, type Episode } from "../server/catalog.ts";
import { EP01_TITLE, PITCHES, PNG_HEADER, SCRIPT, repository } from "./fixtures.ts";

const episodeOf = (catalog: Catalog, id: string): Episode => {
  const episode = catalog.episodes.find((item) => item.id === id);
  assert.ok(episode, `${id} is in the catalog`);
  return episode;
};
const AUDIO = "....audio";

test("every episode on disk is found: by its folder, by its files, or by a file inside its folder", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const catalog = scan(fx.root);
  assert.deepEqual(catalog.episodes.map((episode) => episode.id), ["ep01", "ep04", "ep09"], "ep04 has no src folder and ep09 only a film");
  assert.deepEqual(catalog.courses.map((course) => [course.id, course.title, course.doc, course.file.path]), [["cryptography", "Cryptography — Three-Course Curriculum", "docs/curriculum/cryptography.md", "docs/curriculum/cryptography.md"]], "README.md is the method, not a course");
});

test("what exists for an episode is read from its files", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const episode = episodeOf(scan(fx.root), "ep01");
  assert.deepEqual(episode.status, { research: true, script: true, timeline: true, scenes: true, frames: true, video: true, thumbnail: true, package: true, published: false });
  assert.equal(episode.title, EP01_TITLE, "meta.json names no title, so the title comes from the script");
  assert.deepEqual([episode.script?.scenes, episode.script?.cues, episode.script?.words], [2, 3, 12], "words are counted on what is said");
  assert.equal(episode.timeline?.data.duration, 12.5);
  assert.equal(episode.scenes?.registered, true, "ep01 plays through the Explainer composition of Root.tsx");
  assert.deepEqual([episode.sources?.path, episode.recording_sheet?.path, episode.captions?.path, episode.package?.path], ["build/ep01/sources.md", "build/ep01/voiceover-script.md", "build/ep01/captions.srt", "build/ep01/youtube/package.md"]);
  assert.deepEqual(episode.videos.map((video) => [video.path, video.slug, video.srt?.path]), [["out/course-1/00.episode1/session-cookie.mp4", "session-cookie", "out/course-1/00.episode1/session-cookie.srt"]], "the film and its captions are read from the upload folder");
  assert.deepEqual([episode.thumbnail?.path, episode.thumbnail?.width, episode.thumbnail?.height, episode.thumbnail?.ready], ["out/course-1/00.episode1/thumbnail.png", 3840, 2160, true], "the thumbnail is measured from its header and is what YouTube takes");
  assert.deepEqual([episode.upload?.dir, episode.upload?.package?.path], ["out/course-1/00.episode1", "out/course-1/00.episode1/package.md"], "the upload folder is named from meta.json and the course plan — Module A is 00 — and holds the copy of the package");
  assert.equal(episode.meta?.number, 1);
  assert.equal(episode.updated_at, episode.frames[0]?.created_at, "the episode changed last when its newest file did — the newest frame set");
});

test("the draft track is narration; the research is what is left under build/", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const catalog = scan(fx.root);
  assert.deepEqual(episodeOf(catalog, "ep01").narration.map((file) => file.path), ["build/ep01/narration-raw.wav", "build/ep01/phoneme-check.txt"]);
  assert.deepEqual(episodeOf(catalog, "ep01").extras, [], "nothing of ep01 is research material");
  const research = episodeOf(catalog, "ep04");
  assert.deepEqual(research.extras.map((file) => file.path), ["build/ep04/artifacts/scan.png", "build/ep04/notes.txt"]);
  assert.deepEqual(research.status, { research: true, script: false, timeline: false, scenes: false, frames: false, video: false, thumbnail: false, package: false, published: false }, "a composition in Root.tsx is not a scene build");
  assert.equal(episodeOf(catalog, "ep09").status.video, true, "a film on its own makes an episode");
});

test("a thumbnail is counted, and only called ready when it is what YouTube takes", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  assert.equal(episodeOf(scan(fx.root), "ep04").thumbnail, null, "no file, no thumbnail");
  assert.equal(episodeOf(scan(fx.root), "ep04").upload, null, "no place in a course, no upload folder");
  fx.write("out/ep04-thumbnail.png", PNG_HEADER(3840, 2160));
  let thumbnail = episodeOf(scan(fx.root), "ep04").thumbnail;
  assert.deepEqual([thumbnail?.width, thumbnail?.height, thumbnail?.ready, thumbnail?.size], [3840, 2160, true, 33], "16:9 and at least 640 px wide");
  fx.write("out/ep04-thumbnail.png", PNG_HEADER(480, 270));
  thumbnail = episodeOf(scan(fx.root), "ep04").thumbnail;
  assert.deepEqual([thumbnail?.ready, episodeOf(scan(fx.root), "ep04").status.thumbnail], [false, true], "too narrow for YouTube, but still a thumbnail on disk");
  fx.write("out/ep04-thumbnail.png", "....png");
  thumbnail = episodeOf(scan(fx.root), "ep04").thumbnail;
  assert.deepEqual([thumbnail?.width, thumbnail?.height, thumbnail?.ready], [null, null, false], "a file that is not a PNG cannot be measured");

  // In the upload folder the thumbnail is found by where meta.json places the episode: episode 3 opens Module B, so its folder is 01.episode3.
  fx.write("src/episodes/ep04/meta.json", JSON.stringify({ course: "cryptography", level: 1, number: 3 }));
  fx.write("out/course-1/01.episode3/thumbnail.png", PNG_HEADER(3840, 2160));
  fx.write("out/course-1/01.episode3/anatomy.mp4", "....mp4");
  fx.write("out/course-1/01.episode3/anatomy.srt", "1\n00:00:01,000 --> 00:00:04,500\nPlaintext.\n");
  const placed = episodeOf(scan(fx.root), "ep04");
  assert.deepEqual([placed.thumbnail?.path, placed.upload?.dir, placed.upload?.package, placed.videos.map((video) => [video.path, video.slug, video.srt?.path])], ["out/course-1/01.episode3/thumbnail.png", "out/course-1/01.episode3", null, [["out/course-1/01.episode3/anatomy.mp4", "anatomy", "out/course-1/01.episode3/anatomy.srt"]]], "the upload folder wins over the old file at the root of out/, and a package that was not copied is null, not an error");
});

test("a film that is still at the root of out/, named after its episode, still counts", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  // The layout before 2026-12-12.
  fx.write("src/episodes/ep04/meta.json", JSON.stringify({ course: "cryptography", level: 1, number: 3 }));
  fx.write("out/ep04-anatomy.mp4", "....mp4");
  fx.write("out/ep04-anatomy.srt", "1\n00:00:01,000 --> 00:00:04,500\nPlaintext.\n");
  const legacy = episodeOf(scan(fx.root), "ep04");
  assert.deepEqual([legacy.videos.map((video) => [video.path, video.slug, video.srt?.path]), legacy.upload?.dir], [[["out/ep04-anatomy.mp4", "anatomy", "out/ep04-anatomy.srt"]], "out/course-1/01.episode3"], "the film is shown where it is, and the upload folder is still named");
});

test("a script that is not JSON is no script", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  fx.write("src/episodes/ep01/script.json", "{ broken");
  const episode = episodeOf(scan(fx.root), "ep01");
  assert.equal(episode.status.script, false);
  assert.equal(episode.script, null);
  assert.equal(episode.voice, null, "nothing can be matched to cues that are not known");
});

test("recordings are matched to the cues they cover", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  fx.write("voice/ep01/login.m4a", AUDIO);
  fx.write("voice/ep01/scene-bearer.wav", AUDIO);
  fx.write("voice/ep01/README.md", "not a recording");
  const voice = voiceCoverage(fx.root, "ep01", SCRIPT);
  if (!voice) assert.fail("a script gives a coverage");
  assert.deepEqual([voice.cues, voice.human_cues], [3, 2]);
  assert.deepEqual(voice.recorded, ["login", "replay"], "one file per cue, and a whole-scene take covers each of its cues");
  assert.deepEqual(voice.missing, ["header"]);
  assert.deepEqual(voice.scene_takes, ["scene-bearer"]);
  assert.deepEqual(voice.files.map((file) => file.name), ["login.m4a", "scene-bearer.wav"]);
  assert.equal(voiceCoverage(fx.root, "ep01", null), null, "nothing to match without a script");
});

test("review frames come from the manifest of each render, newest set first", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const episode = episodeOf(scan(fx.root), "ep01");
  assert.deepEqual(episode.frames.map((set) => set.tag), ["v1", "from the master"], "newest set first — the v1 stills were rendered after the title frame existed");
  const v1 = episode.frames[0];
  if (!v1) assert.fail("the render is there");
  assert.deepEqual([v1.dir, v1.every, v1.composition, v1.duration, v1.manifest?.path], ["out/stills/ep01/v1", "cue", "Explainer", 12.5, "out/stills/ep01/v1/manifest.json"]);
  assert.deepEqual(
    v1.frames.map((frame) => [frame.file, frame.t, frame.scene, frame.cue, frame.show]),
    [
      ["t0001.00.png", 1, "hook", "login", "After you log in."],
      ["t0007.10.png", 7.1, "hook", "header", "One header beats your password."],
      ["t0008.50.png", 8.5, "bearer", "replay", "Copy the header."],
    ],
    "a frame the manifest lists but that is not on disk is left out",
  );
  assert.deepEqual(v1.sheets.map((sheet) => sheet.path), ["out/stills/ep01/v1/sheet-01.png"]);
  const master = episode.frames[1];
  assert.deepEqual([master?.every, master?.frames.map((frame) => frame.file), master?.manifest], ["master", ["ep01-title-frame.png"], null], "the thumbnail is named after the episode too, but it is not a review frame");
});

test("frames without a manifest are still shown, by their file names", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  fx.write("out/stills/ep04/v1/t0012.50.png", "....png");
  fx.write("out/stills/ep04/v1/stray.txt", "not a frame");
  const set = episodeOf(scan(fx.root), "ep04").frames[0];
  assert.deepEqual([set?.tag, set?.every, set?.frames.map((frame) => [frame.file, frame.t])], ["v1", null, [["t0012.50.png", 12.5]]]);
});

test("an episode is placed in its course by meta.json, by its title, or by the reference in sources.md", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const course = { id: "cryptography", title: "Cryptography — Three-Course Curriculum" };
  // Without a place in meta.json, the script's title places the episode.
  fx.write("src/episodes/ep01/meta.json", "{}");
  let episode = episodeOf(scan(fx.root), "ep01");
  assert.deepEqual(episode.course, { ...course, level: 1, number: 1 }, "the script's title matches a row of the plan");
  assert.equal(episode.planned?.artifact, "A file encrypted with one OpenSSL command; the ciphertext");

  // meta.json says exactly where the episode sits, and wins over the title.
  fx.write("src/episodes/ep01/meta.json", JSON.stringify({ course: "cryptography", level: 2, number: 7, youtube_url: "https://youtu.be/x", thesis: "Said in meta.json." }));
  episode = episodeOf(scan(fx.root), "ep01");
  assert.deepEqual([episode.course?.level, episode.course?.number, episode.status.published, episode.thesis], [2, 7, true, "Said in meta.json."]);

  // Without a matching title, the `C2 · 7` reference in the head of sources.md places it.
  fx.write("src/episodes/ep01/script.json", JSON.stringify({ ...SCRIPT, title: "A title the plan does not have" }));
  fx.write("src/episodes/ep01/meta.json", JSON.stringify({ course: "cryptography" }));
  episode = episodeOf(scan(fx.root), "ep01");
  assert.deepEqual([episode.course?.level, episode.course?.number, episode.title], [2, 7, "A title the plan does not have"]);

  // A position the plan does not have, and nothing else to go by, leaves the episode outside every course.
  fx.write("src/episodes/ep01/meta.json", JSON.stringify({ course: "cryptography", level: 9, number: 1 }));
  fx.write("build/ep01/sources.md", "# ep01 — A title the plan does not have\n\nNo course line here.\n");
  episode = episodeOf(scan(fx.root), "ep01");
  assert.equal(episode.course, null);
  assert.equal(episode.planned, null);
});

test("the course counts the episodes that were started for its rows", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const course = courseProgress(scan(fx.root))[0];
  assert.deepEqual([course?.planned, course?.started, course?.rendered, course?.published], [31, 1, 1, 0], "30 declared for level 1, and the one row level 2 lists");
  assert.deepEqual(course?.levels.map((level) => [level.number, level.declared, level.started, level.rendered]), [[1, 30, 1, 1], [2, 1, 0, 0]], "a level without a declared count has as many as its table lists");
});

test("pitch sets are read from docs/pitches, and a broken file says so instead of hiding", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const [broken, notes] = scan(fx.root).pitches;
  assert.deepEqual([broken?.id, broken?.file.path, broken?.error], ["broken", "docs/pitches/broken.json", "docs/pitches/broken.json is not readable JSON."], "the newest file comes first, and it is the broken one");
  assert.deepEqual([notes?.id, notes?.title, notes?.created, notes?.seed, notes?.chosen, notes?.episode, notes?.pitches.length, notes?.error], ["ep02-notes", PITCHES.title, PITCHES.created, PITCHES.seed, 1, "ep02", 2, null]);

  // An episode takes the thesis of the pitch that was chosen for it.
  fx.write("docs/pitches/ep04-notes.json", JSON.stringify({ ...PITCHES, episode: "ep04", chosen: 0 }));
  assert.equal(episodeOf(scan(fx.root), "ep04").thesis, "A lock anyone can inspect.");
});

test("what changed is one list, newest first, with the kind of file and the episode it belongs to", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const { changes } = scan(fx.root);
  const times = changes.map((change) => change.mtime);
  assert.deepEqual(times, [...times].sort((a, b) => b - a), "newest first");
  assert.equal(new Set(changes.map((change) => change.path)).size, changes.length, "no file is listed twice");
  const kind = Object.fromEntries(changes.map((change) => [change.path, `${change.group}:${change.episode_id ?? "-"}`]));
  assert.deepEqual(kind, {
    "out/ep09-teaser.mp4": "video:ep09",
    "build/ep04/notes.txt": "research:ep04",
    "build/ep04/artifacts/scan.png": "research:ep04",
    "out/stills/ep01/v1/sheet-01.png": "frames:ep01",
    "out/stills/ep01/v1/t0008.50.png": "frames:ep01",
    "out/stills/ep01/v1/t0007.10.png": "frames:ep01",
    "out/stills/ep01/v1/t0001.00.png": "frames:ep01",
    "out/stills/ep01/v1/manifest.json": "frames:ep01",
    "out/ep01-title-frame.png": "frames:ep01",
    "out/course-1/00.episode1/session-cookie.srt": "video:ep01",
    "out/course-1/00.episode1/session-cookie.mp4": "video:ep01",
    "out/course-1/00.episode1/package.md": "package:ep01",
    "build/ep01/youtube/package.md": "package:ep01",
    "out/course-1/00.episode1/thumbnail.png": "package:ep01",
    "build/ep01/voiceover-script.md": "timeline:ep01",
    "build/ep01/captions.srt": "timeline:ep01",
    "build/ep01/phoneme-check.txt": "timeline:ep01",
    "build/ep01/narration-raw.wav": "timeline:ep01",
    "build/ep01/sources.md": "sources:ep01",
    "src/episodes/ep01/Explainer.tsx": "scenes:ep01",
    "src/episodes/ep01/Scenes.tsx": "scenes:ep01",
    "src/episodes/ep01/timeline.json": "timeline:ep01",
    "src/episodes/ep01/script.json": "script:ep01",
    "docs/curriculum/cryptography.md": "course:-",
    "docs/pitches/ep02-notes.json": "pitches:ep02",
    "docs/pitches/broken.json": "pitches:-",
  });
  assert.equal(changes[0]?.path, "out/ep09-teaser.mp4");
});

test("the signature changes when a file changes, and only then", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const before = scan(fx.root);
  assert.equal(scan(fx.root).signature, before.signature, "reading again changes nothing");
  fx.touch("build/ep01/captions.srt", 30);
  const afterCaptions = scan(fx.root);
  assert.notEqual(afterCaptions.signature, before.signature, "a new captions file is a change");
  fx.touch("out/stills/ep01/v1/manifest.json", 30);
  const afterManifest = scan(fx.root);
  assert.notEqual(afterManifest.signature, afterCaptions.signature, "so is a frame manifest written again");
  fx.write("out/ep04-note.txt", "a file outside every episode");
  assert.equal(scan(fx.root).signature, afterManifest.signature, "a file nothing shows does not count as a change");
});

test("the one-line summary carries the same flags and a few words on each", (t) => {
  const fx = repository();
  t.after(fx.cleanup);
  const byId = Object.fromEntries(summaries(scan(fx.root)).map((summary) => [summary.id, summary]));
  const ep01 = byId.ep01;
  if (!ep01) assert.fail("ep01 is summarised");
  assert.deepEqual(ep01.notes, {
    research: "sources.md",
    script: "2 scenes · 3 cues",
    timeline: "0:12 long",
    scenes: "registered",
    frames: "v1 · 3 frames",
    video: "1 rendered",
    thumbnail: "3840 × 2160",
    package: "",
    published: "",
  });
  assert.deepEqual([ep01.frames, ep01.frame_tag, ep01.videos, ep01.duration, ep01.human_cues, ep01.words, ep01.youtube_url], [3, "v1", 1, 12.5, 0, 12, null]);
  assert.deepEqual(ep01.course, { id: "cryptography", title: "Cryptography — Three-Course Curriculum", level: 1, number: 1 });
  assert.equal(byId.ep04?.notes.research, "2 files");
  assert.equal(byId.ep09?.title, "ep09", "without a script an episode is known by its id");

  fx.write("build/ep04/one-more.txt", "x");
  fx.write("build/ep04/sources.md", "# ep04\n");
  const ep04 = summaries(scan(fx.root)).find((summary) => summary.id === "ep04");
  assert.deepEqual([ep04?.notes.research, ep04?.notes.frames, ep04?.status.research], ["sources.md + 3 files", "", true]);
  assert.equal(episodeSummary(episodeOf(scan(fx.root), "ep09")).status.frames, false);
});
