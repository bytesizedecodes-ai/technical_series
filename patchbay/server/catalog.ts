// What Patchbay knows about the repository, read from its files on every scan. Nothing is stored:
// the pages always show what is on disk right now.
import fs from "node:fs";
import path from "node:path";
import { compositionId } from "./config.ts";
import { parseCourse, titleKey, type Course, type PlannedEpisode } from "./curriculum.ts";

export type FileRef = { path: string; size: number; mtime: number };
export type ScriptScene = { id: string; chapter?: string; captions: { cue: string; say?: string; show?: string; pause?: number }[] };
export type Script = { id?: string; title?: string; voice?: string; speed?: number; scenes: ScriptScene[] };
export type TimelineScene = { id: string; chapter: string; start: number; end: number; captions: { cue: string; show: string; start: number; end: number }[] };
export type Timeline = { id: string; title?: string; fps: number; duration: number; scenes: TimelineScene[] };
export type Manifest = { composition?: string; tag?: string; every?: string; duration?: number; frames: { file: string; t?: number; scene?: string; chapter?: string; cue?: string; show?: string }[] };

export type Frame = FileRef & { file: string; t: number | null; scene: string | null; chapter: string | null; cue: string | null; show: string | null };
/** One render of review frames: `out/stills/<ep>/<tag>/`, with the manifest that says what each frame shows. */
export type FrameSet = { tag: string; dir: string; created_at: number; every: string | null; composition: string | null; duration: number | null; frames: Frame[]; sheets: FileRef[]; manifest: FileRef | null };

export type EpisodeMeta = { title?: string; thesis?: string; course?: string; level?: number; number?: number; youtube_url?: string };
export type Status = { research: boolean; script: boolean; timeline: boolean; scenes: boolean; frames: boolean; video: boolean; thumbnail: boolean; package: boolean; published: boolean };
export type CourseLink = { id: string; title: string; level: number; number: number };
export type VoiceFile = FileRef & { name: string; cue: string | null; scene: string | null };
export type Voice = { files: VoiceFile[]; cues: number; human_cues: number; recorded: string[]; missing: string[]; scene_takes: string[] };
export type Video = FileRef & { slug: string; srt: FileRef | null };
/** The episode's YouTube thumbnail: `thumbnail.png` in its upload folder. `ready` is whether it is what YouTube takes. */
export type Thumbnail = FileRef & { width: number | null; height: number | null; ready: boolean };
/** The episode's upload folder — one folder per episode inside its course's, holding the film, its captions, the thumbnail and a copy of the package — and that copy. */
export type Upload = { dir: string; package: FileRef | null };

export type Episode = {
  id: string;
  title: string;
  thesis: string | null;
  meta: EpisodeMeta | null;
  course: CourseLink | null;
  planned: PlannedEpisode | null;
  status: Status;
  script: (FileRef & { scenes: number; cues: number; words: number; data: Script }) | null;
  timeline: (FileRef & { data: Timeline }) | null;
  sources: FileRef | null;
  recording_sheet: FileRef | null;
  captions: FileRef | null;
  scenes: { files: FileRef[]; registered: boolean } | null;
  frames: FrameSet[];
  videos: Video[];
  thumbnail: Thumbnail | null;
  upload: Upload | null;
  voice: Voice | null;
  package: FileRef | null;
  /** Research material under build/<ep>/ besides sources.md: saved PDFs, page scans, transcripts. */
  extras: FileRef[];
  /** What the narration build left under build/<ep>/: the draft track and the phoneme check. */
  narration: FileRef[];
  updated_at: number;
};

export type Pitch = { title: string; thesis: string; why_now: string; artifacts: string[]; sources: string[]; risk: string };
export type PitchSet = { id: string; file: FileRef; title: string; created: string | null; seed: string | null; chosen: number | null; episode: string | null; pitches: Pitch[]; error: string | null };

export type Change = FileRef & { episode_id: string | null; group: string };

export type LevelView = Course["levels"][number] & { started: number; rendered: number; published: number };
export type CourseView = Omit<Course, "levels"> & { file: FileRef; levels: LevelView[] };

export type Catalog = { scanned_at: number; signature: string; courses: CourseView[]; episodes: Episode[]; pitches: PitchSet[]; changes: Change[] };

export type EpisodeSummary = {
  id: string;
  title: string;
  thesis: string | null;
  course: CourseLink | null;
  status: Status;
  /** A few words beside each flag: what is on disk, counted. */
  notes: Record<string, string>;
  scenes: number;
  cues: number;
  words: number;
  frames: number;
  frame_tag: string | null;
  frame_created_at: number | null;
  videos: number;
  duration: number | null;
  human_cues: number;
  youtube_url: string | null;
  updated_at: number;
};

const EP_DIR = /^ep\d+$/;
const EP_FILE = /^ep\d+-/;
/** The episode's YouTube thumbnail, which `npm run thumbnail` writes beside its film. */
const THUMBNAIL = "thumbnail.png";
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const AUDIO = /\.(wav|m4a|mp3|aac|flac|ogg)$/i;
/** Files `npm run voice` writes beside the sources: the draft track and the phoneme check. */
const NARRATION_FILE = /^(narration|phoneme-check)/i;
const SKIPPED_DIRS = new Set(["chunks", "model-cache", "node_modules"]);

const stat = (root: string, rel: string): FileRef | null => {
  try {
    const info = fs.statSync(path.join(root, rel));
    return info.isFile() ? { path: rel, size: info.size, mtime: Math.floor(info.mtimeMs / 1000) } : null;
  } catch {
    return null;
  }
};

const readText = (root: string, rel: string): string | null => {
  try {
    return fs.readFileSync(path.join(root, rel), "utf8");
  } catch {
    return null;
  }
};

const readJson = <T>(root: string, rel: string): T | null => {
  const text = readText(root, rel);
  if (text == null) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const listDir = (root: string, rel: string): string[] => {
  try {
    return fs.readdirSync(path.join(root, rel)).sort();
  } catch {
    return [];
  }
};

const isDir = (root: string, rel: string) => {
  try {
    return fs.statSync(path.join(root, rel)).isDirectory();
  } catch {
    return false;
  }
};

/** Width and height of a PNG, read from the first bytes of its header and nothing else. */
function pngSize(root: string, rel: string): { width: number; height: number } | null {
  let fd: number | null = null;
  try {
    fd = fs.openSync(path.join(root, rel), "r");
    const head = Buffer.alloc(24);
    return fs.readSync(fd, head, 0, 24, 0) === 24 && head.subarray(0, 8).equals(PNG_SIGNATURE) ? { width: head.readUInt32BE(16), height: head.readUInt32BE(20) } : null;
  } catch {
    return null;
  } finally {
    if (fd !== null) fs.closeSync(fd);
  }
}

/** YouTube takes a custom thumbnail at 16:9, at least 640 px wide and under 50 MB from a desktop (support.google.com/youtube/answer/72431). */
function readThumbnail(root: string, file: FileRef): Thumbnail {
  const size = pngSize(root, file.path);
  const ready = size != null && size.width >= 640 && Math.abs(size.width / size.height - 16 / 9) < 0.01 && file.size < 50 * 1024 * 1024;
  return { ...file, width: size?.width ?? null, height: size?.height ?? null, ready };
}

/** Every file under a folder, depth first, without the folders that hold hundreds of working files. */
function walk(root: string, rel: string, out: FileRef[] = []): FileRef[] {
  for (const name of listDir(root, rel)) {
    if (name.startsWith(".")) continue;
    const child = `${rel}/${name}`;
    if (isDir(root, child)) {
      if (!SKIPPED_DIRS.has(name)) walk(root, child, out);
    } else {
      const ref = stat(root, child);
      if (ref) out.push(ref);
    }
  }
  return out;
}

const newest = (files: FileRef[]) => files.reduce((latest, file) => Math.max(latest, file.mtime), 0);
/** Drops the files that are not there, so a page never has to test for null. */
const present = (...refs: (FileRef | null)[]) => refs.filter((ref): ref is FileRef => ref != null);
const wordCount = (script: Script | null) => (script?.scenes ?? []).reduce((total, scene) => total + scene.captions.reduce((n, caption) => n + String(caption.say ?? caption.show ?? "").split(/\s+/).filter(Boolean).length, 0), 0);
const cueCount = (script: Script | null) => (script?.scenes ?? []).reduce((n, scene) => n + scene.captions.length, 0);

/** Which recordings in `voice/<ep>/` cover which cues: one file per cue named after it, or `scene-<id>` for a whole scene. */
export function voiceCoverage(root: string, id: string, script: Script | null): Voice | null {
  if (!script?.scenes?.length) return null;
  const dir = `voice/${id}`;
  const files: VoiceFile[] = listDir(root, dir)
    .filter((name) => AUDIO.test(name))
    .flatMap((name) => {
      const ref = stat(root, `${dir}/${name}`);
      if (!ref) return [];
      const stem = name.replace(AUDIO, "");
      const scene = stem.startsWith("scene-") ? stem.slice(6) : null;
      return [{ ...ref, name, cue: scene ? null : stem, scene }];
    });
  const has = (stem: string) => files.some((file) => file.cue === stem || file.scene === stem);
  const recorded: string[] = [];
  const missing: string[] = [];
  const sceneTakes: string[] = [];
  for (const scene of script.scenes) {
    if (files.some((file) => file.scene === scene.id)) sceneTakes.push(`scene-${scene.id}`);
    for (const caption of scene.captions) (has(caption.cue) || has(scene.id) ? recorded : missing).push(caption.cue);
  }
  return { files, cues: recorded.length + missing.length, human_cues: recorded.length, recorded, missing, scene_takes: sceneTakes };
}

/** `ep01` is the only episode whose review images were ever written loose at the root of out/stills/. */
function frameSets(root: string, id: string): FrameSet[] {
  const sets: FrameSet[] = [];
  const base = `out/stills/${id}`;
  for (const tag of listDir(root, base)) {
    const dir = `${base}/${tag}`;
    if (!isDir(root, dir)) continue;
    const manifestRef = stat(root, `${dir}/manifest.json`);
    const manifest = readJson<Manifest>(root, `${dir}/manifest.json`);
    const pngs = listDir(root, dir).flatMap((name) => {
      const ref = /\.png$/i.test(name) ? stat(root, `${dir}/${name}`) : null;
      return ref ? [{ name, ref }] : [];
    });
    const isSheet = (name: string) => /^sheet/.test(name);
    const sheetRefs = pngs.filter((entry) => isSheet(entry.name)).map((entry) => entry.ref);
    const frames: Frame[] = manifest?.frames?.length
      ? manifest.frames.flatMap((frame) => {
          const name = path.posix.basename(frame.file);
          const found = pngs.find((entry) => entry.name === name);
          return found ? [{ ...found.ref, file: name, t: frame.t ?? null, scene: frame.scene ?? null, chapter: frame.chapter ?? null, cue: frame.cue ?? null, show: frame.show ?? null }] : [];
        })
      : pngs
          .filter((entry) => !isSheet(entry.name))
          .map((entry) => {
            const time = /t(\d+(?:\.\d+)?)\.png/i.exec(entry.name);
            return { ...entry.ref, file: entry.name, t: time ? Number(time[1]) : null, scene: null, chapter: null, cue: null, show: null };
          });
    if (frames.length || sheetRefs.length) {
      sets.push({ tag, dir, created_at: newest([...frames, ...sheetRefs]), every: manifest?.every ?? null, composition: manifest?.composition ?? null, duration: manifest?.duration ?? null, frames, sheets: sheetRefs, manifest: manifestRef });
    }
  }
  // Frames cut from the encoded film itself, and any image named after the episode at the root of out/ — the thumbnail aside, which is its own thing.
  const loose = listDir(root, "out").flatMap((name) => {
    const ref = EP_FILE.test(name) && name.startsWith(`${id}-`) && !name.endsWith(THUMBNAIL) && /\.png$/i.test(name) ? stat(root, `out/${name}`) : null;
    return ref ? [ref] : [];
  });
  const fromMaster = [...walk(root, `out/verify/${id}`), ...loose].filter((file) => /\.png$/i.test(file.path));
  if (fromMaster.length) {
    sets.push({ tag: "from the master", dir: `out/verify/${id}`, created_at: newest(fromMaster), every: "master", composition: null, duration: null, frames: fromMaster.map((file) => ({ ...file, file: path.posix.basename(file.path), t: null, scene: null, chapter: null, cue: null, show: null })), sheets: [], manifest: null });
  }
  if (id === "ep01") {
    const sheets = listDir(root, "out/stills").flatMap((name) => {
      const ref = stat(root, `out/stills/${name}`);
      return ref && /\.png$/i.test(name) ? [ref] : [];
    });
    const frames = listDir(root, "out/stills/frames").flatMap((name) => {
      const ref = stat(root, `out/stills/frames/${name}`);
      const time = /t(\d+(?:\.\d+)?)\.png/i.exec(name);
      return ref && /\.png$/i.test(name) ? [{ ...ref, file: name, t: time ? Number(time[1]) : null, scene: null, chapter: null, cue: null, show: null }] : [];
    });
    if (sheets.length || frames.length) sets.push({ tag: "first review", dir: "out/stills", created_at: newest([...sheets, ...frames]), every: null, composition: "Explainer", duration: null, frames, sheets, manifest: null });
  }
  return sets.sort((a, b) => b.created_at - a.created_at);
}

type LinkSource = { id: string; meta: EpisodeMeta | null; scriptTitle: string | null; sourcesHead: string | null };

/** The folder an episode's upload set lives in: `out/course-<level>/<module>.episode<number>`, where the module is where the course plan puts the episode, counted from 00. `scripts/deliver.mjs` names it; this mirrors its rule, so change both together. null when meta.json does not place the episode in a course. */
export function uploadDir(courses: CourseView[], meta: EpisodeMeta | null): string | null {
  if (!meta?.course || meta.level == null || meta.number == null) return null;
  const level = courses.find((course) => course.id === meta.course)?.levels.find((item) => item.number === meta.level);
  const module = level?.modules.findIndex((item) => item.episodes.some((episode) => episode.number === meta.number)) ?? -1;
  return `out/course-${meta.level}/${String(Math.max(module, 0)).padStart(2, "0")}.episode${meta.number}`;
}

function readEpisode(root: string, id: string, outFiles: FileRef[], rootSource: string | null, courses: CourseView[]): Omit<Episode, "course" | "planned" | "thesis"> & LinkSource {
  const dir = `src/episodes/${id}`;
  const meta = readJson<EpisodeMeta>(root, `${dir}/meta.json`) ?? null;
  const scriptRef = stat(root, `${dir}/script.json`);
  const scriptData = scriptRef ? readJson<Script>(root, `${dir}/script.json`) ?? null : null;
  const timelineRef = stat(root, `${dir}/timeline.json`);
  const timelineData = timelineRef ? readJson<Timeline>(root, `${dir}/timeline.json`) ?? null : null;
  const sources = stat(root, `build/${id}/sources.md`);
  const recordingSheet = stat(root, `build/${id}/voiceover-script.md`);
  const captions = stat(root, `build/${id}/captions.srt`);
  const packageRef = stat(root, `build/${id}/youtube/package.md`);
  const sceneFiles = ["Scenes.tsx", "Explainer.tsx"].flatMap((name) => {
    const ref = stat(root, `${dir}/${name}`);
    return ref ? [ref] : [];
  });
  const known = new Set([sources, recordingSheet, captions, packageRef, scriptRef, timelineRef].filter((ref): ref is FileRef => ref != null).map((ref) => ref.path));
  const rest = walk(root, `build/${id}`).filter((file) => !known.has(file.path));
  const narration = rest.filter((file) => NARRATION_FILE.test(path.posix.basename(file.path)));
  const extras = rest.filter((file) => !narration.includes(file));
  const frames = frameSets(root, id);
  // The upload folder (scripts/deliver.mjs): the film, its captions and the thumbnail, plus the copy of the package.
  const folder = uploadDir(courses, meta);
  const inside = folder ? outFiles.filter((file) => file.path.startsWith(`${folder}/`) && !file.path.slice(folder.length + 1).includes("/")) : [];
  // The layout before 2026-12-12: the film and the thumbnail at the root of out/, named after the episode.
  const loose = outFiles.filter((file) => path.posix.dirname(file.path) === "out" && path.posix.basename(file.path).startsWith(`${id}-`));
  const isFilm = (file: FileRef) => /\.(mp4|webm)$/i.test(file.path);
  const withCaptions = (file: FileRef): Video => ({ ...file, slug: path.posix.basename(file.path, path.posix.extname(file.path)).replace(new RegExp(`^${id}-`), ""), srt: stat(root, file.path.replace(/\.(mp4|webm)$/i, ".srt")) });
  const videos = [...inside, ...loose].filter(isFilm).map(withCaptions).sort((a, b) => a.path.localeCompare(b.path));
  const thumbnailRef = inside.find((file) => file.path === `${folder}/${THUMBNAIL}`) ?? outFiles.find((file) => file.path === `out/${id}-${THUMBNAIL}`);
  const thumbnail = thumbnailRef ? readThumbnail(root, thumbnailRef) : null;
  const upload = folder ? { dir: folder, package: stat(root, `${folder}/package.md`) } : null;
  const voice = voiceCoverage(root, id, scriptData);
  const registered = rootSource != null && sceneFiles.length === 2 && new RegExp(`id\\s*=\\s*["']${compositionId(id)}["']`).test(rootSource);
  const sourcesText = sources ? (readText(root, sources.path)?.split("\n").slice(0, 8).join("\n") ?? null) : null;
  const files = present(scriptRef, timelineRef, sources, recordingSheet, captions, packageRef, upload?.package ?? null, thumbnail, ...sceneFiles, ...narration, ...extras, ...frames.flatMap((set) => [...set.frames, ...set.sheets]), ...videos, ...(voice?.files ?? []));
  return {
    id,
    title: meta?.title ?? scriptData?.title ?? id,
    meta,
    status: {
      research: extras.length > 0 || sources != null,
      script: scriptRef != null && scriptData != null,
      timeline: timelineRef != null,
      scenes: sceneFiles.length === 2,
      frames: frames.some((set) => set.frames.length > 0),
      video: videos.length > 0,
      thumbnail: thumbnail != null,
      package: packageRef != null,
      published: Boolean(meta?.youtube_url),
    },
    script: scriptRef && scriptData ? { ...scriptRef, scenes: scriptData.scenes?.length ?? 0, cues: cueCount(scriptData), words: wordCount(scriptData), data: scriptData } : null,
    timeline: timelineRef && timelineData ? { ...timelineRef, data: timelineData } : null,
    sources,
    recording_sheet: recordingSheet,
    captions,
    scenes: sceneFiles.length ? { files: sceneFiles, registered } : null,
    frames,
    videos,
    thumbnail,
    upload,
    voice,
    package: packageRef,
    extras,
    narration,
    updated_at: newest(files),
    // The link sources: meta.json, the script's title, and the course reference on the third line of sources.md (`C1 · 1`).
    scriptTitle: scriptData?.title ?? null,
    sourcesHead: sourcesText,
  };
}

function readPitches(root: string): PitchSet[] {
  return listDir(root, "docs/pitches")
    .filter((name) => /\.json$/i.test(name))
    .map((name) => {
      const file = stat(root, `docs/pitches/${name}`);
      if (!file) return null;
      const data = readJson<Record<string, unknown>>(root, file.path);
      const pitches = Array.isArray(data?.pitches) ? (data.pitches as Pitch[]).filter((pitch) => pitch && typeof pitch === "object" && typeof pitch.title === "string") : [];
      const text = (value: unknown) => (typeof value === "string" ? value : null);
      return {
        id: name.replace(/\.json$/i, ""),
        file,
        title: text(data?.title) ?? pitches[0]?.title ?? name,
        created: text(data?.created),
        seed: text(data?.seed),
        chosen: Number.isInteger(data?.chosen) ? (data?.chosen as number) : null,
        episode: text(data?.episode),
        pitches,
        error: !data ? `docs/pitches/${name} is not readable JSON.` : !Array.isArray(data.pitches) ? 'The file has no "pitches" list.' : null,
      };
    })
    .filter((set): set is PitchSet => set != null)
    .sort((a, b) => b.file.mtime - a.file.mtime);
}

function readCourses(root: string): CourseView[] {
  return listDir(root, "docs/curriculum")
    .filter((name) => /\.md$/i.test(name) && !/^readme$/i.test(name.replace(/\.md$/i, "")))
    .flatMap((name) => {
      const id = name.replace(/\.md$/i, "");
      const file = stat(root, `docs/curriculum/${name}`);
      if (!file) return [];
      const course = parseCourse(id, readText(root, file.path) ?? "");
      return [{ ...course, file, levels: course.levels.map((level) => ({ ...level, started: 0, rendered: 0, published: 0 })) }];
    })
    .filter((course) => course.levels.length > 0)
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Every episode id the repository holds: a folder named after it, a file named `<ep>-…`, or a file inside a folder named after it. */
function episodeIds(root: string, outFiles: FileRef[]): string[] {
  const ids = new Set<string>();
  for (const rel of ["src/episodes", "build", "out/stills", "voice"]) {
    for (const name of listDir(root, rel)) if (EP_DIR.test(name)) ids.add(name);
  }
  for (const file of outFiles) {
    const base = path.posix.basename(file.path);
    const named = EP_FILE.exec(base);
    if (named) ids.add(base.slice(0, named[0].length - 1));
    const folder = file.path.split("/").find((segment) => EP_DIR.test(segment));
    if (folder) ids.add(folder);
  }
  return [...ids].sort();
}

/** Where an episode sits in a course: meta.json says so exactly; otherwise the script's title is matched against the plan, then the reference in sources.md. */
function linkCourse(source: LinkSource, courses: CourseView[]): { link: CourseLink; planned: PlannedEpisode } | null {
  const meta = source.meta;
  const byPosition = (courseId: string | null, level: number, number: number) => {
    for (const course of courses) {
      if (courseId && course.id !== courseId) continue;
      const found = course.levels.find((item) => item.number === level)?.episodes.find((item) => item.number === number);
      if (found) return { link: { id: course.id, title: course.title, level, number }, planned: found };
    }
    return null;
  };
  if (meta?.course && meta.level != null && meta.number != null) {
    const found = byPosition(meta.course, meta.level, meta.number);
    if (found) return found;
  }
  if (source.scriptTitle) {
    const key = titleKey(source.scriptTitle);
    for (const course of courses) {
      for (const level of course.levels) {
        const found = level.episodes.find((episode) => titleKey(episode.title) === key);
        if (found) return { link: { id: course.id, title: course.title, level: level.number as number, number: found.number }, planned: found };
      }
    }
  }
  const reference = source.sourcesHead ? /C(\d+)\s*·\s*(\d+)/.exec(source.sourcesHead) : null;
  if (reference) return byPosition(meta?.course ?? null, Number(reference[1]), Number(reference[2]));
  return null;
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const count = (n: number, singular: string, plural = `${singular}s`) => (n === 1 ? `1 ${singular}` : `${n} ${plural}`);

export function episodeSummary(episode: Episode): EpisodeSummary {
  const latest = episode.frames[0];
  return {
    id: episode.id,
    title: episode.title,
    thesis: episode.thesis,
    course: episode.course,
    status: episode.status,
    notes: {
      research: episode.sources ? (episode.extras.length ? `sources.md + ${count(episode.extras.length, "file")}` : "sources.md") : episode.extras.length ? count(episode.extras.length, "file") : "",
      script: episode.script ? `${episode.script.scenes} scenes · ${episode.script.cues} cues` : "",
      timeline: episode.timeline ? `${clock(episode.timeline.data.duration)} long` : "",
      scenes: episode.scenes ? (episode.scenes.registered ? "registered" : "not registered in Root.tsx") : "",
      frames: latest ? `${latest.tag} · ${count(latest.frames.length, "frame")}` : "",
      video: episode.videos.length ? `${episode.videos.length} rendered` : "",
      thumbnail: episode.thumbnail ? (episode.thumbnail.width != null ? `${episode.thumbnail.width} × ${episode.thumbnail.height}` : "not a readable PNG") : "",
      package: "",
      published: episode.meta?.youtube_url ?? "",
    },
    scenes: episode.script?.scenes ?? 0,
    cues: episode.script?.cues ?? 0,
    words: episode.script?.words ?? 0,
    frames: latest?.frames.length ?? 0,
    frame_tag: latest?.tag ?? null,
    frame_created_at: latest?.created_at ?? null,
    videos: episode.videos.length,
    duration: episode.timeline?.data.duration ?? null,
    human_cues: episode.voice?.human_cues ?? 0,
    youtube_url: episode.meta?.youtube_url ?? null,
    updated_at: episode.updated_at,
  };
}

/** A short hash of every file the catalog saw, so a scan can tell whether anything changed. */
function signatureOf(files: FileRef[]): string {
  let hash = 0x811c9dc5;
  for (const file of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    for (const char of `${file.path}:${file.size}:${file.mtime}`) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
  }
  return hash.toString(16);
}

export function scan(root: string): Catalog {
  const outFiles = walk(root, "out");
  const courses = readCourses(root);
  const pitches = readPitches(root);
  const rootSource = readText(root, "src/Root.tsx");
  const episodes: Episode[] = episodeIds(root, outFiles).map((id) => {
    const episode = readEpisode(root, id, outFiles, rootSource, courses);
    const linked = linkCourse(episode, courses);
    const { scriptTitle: _scriptTitle, sourcesHead: _sourcesHead, ...rest } = episode;
    const chosenSet = pitches.find((set) => set.episode === id && set.chosen != null);
    const chosen = chosenSet ? chosenSet.pitches[chosenSet.chosen as number] : undefined;
    return {
      ...rest,
      course: linked?.link ?? null,
      planned: linked?.planned ?? null,
      title: episode.meta?.title ?? episode.scriptTitle ?? linked?.planned.title ?? id,
      thesis: episode.meta?.thesis ?? chosen?.thesis ?? null,
    };
  });
  const changes: Change[] = [];
  for (const episode of episodes) {
    const groups: [string, FileRef[]][] = [
      ["script", present(episode.script)],
      // The narration build writes the timeline, the captions and the recording sheet together.
      ["timeline", present(episode.timeline, episode.captions, episode.recording_sheet, ...episode.narration)],
      ["sources", present(episode.sources)],
      ["scenes", episode.scenes?.files ?? []],
      ["voice", episode.voice?.files ?? []],
      // What goes to YouTube: the package document, its copy in the upload folder, and the thumbnail.
      ["package", present(episode.package, episode.upload?.package ?? null, episode.thumbnail)],
      ["research", episode.extras],
      ["video", [...episode.videos, ...episode.videos.flatMap((video) => present(video.srt))]],
      ["frames", episode.frames.flatMap((set) => [...present(set.manifest), ...set.frames, ...set.sheets])],
    ];
    for (const [group, files] of groups) {
      for (const file of files) changes.push({ ...file, episode_id: episode.id, group });
    }
  }
  for (const course of courses) changes.push({ ...course.file, episode_id: null, group: "course" });
  for (const set of pitches) changes.push({ ...set.file, episode_id: set.episode, group: "pitches" });
  changes.sort((a, b) => b.mtime - a.mtime);
  for (const course of courses) {
    for (const level of course.levels) {
      for (const planned of level.episodes) {
        const episode = episodes.find((item) => item.course && item.course.id === course.id && item.course.level === level.number && item.course.number === planned.number);
        if (!episode) continue;
        level.started += 1;
        if (episode.status.video) level.rendered += 1;
        if (episode.status.published) level.published += 1;
      }
    }
  }
  return { scanned_at: Math.floor(Date.now() / 1000), signature: signatureOf(changes), courses, episodes, pitches, changes };
}

/** What the list pages need: every episode in one line each. */
export const summaries = (catalog: Catalog): EpisodeSummary[] => catalog.episodes.map(episodeSummary).sort((a, b) => a.id.localeCompare(b.id));

/** A short statement of each course for the home page. */
export function courseProgress(catalog: Catalog) {
  return catalog.courses.map((course) => {
    const levels = course.levels.map((level) => ({ number: level.number, title: level.title, declared: level.declared ?? level.episodes.length, started: level.started, rendered: level.rendered, published: level.published }));
    return { id: course.id, title: course.title, levels, planned: levels.reduce((n, level) => n + level.declared, 0), started: levels.reduce((n, level) => n + level.started, 0), rendered: levels.reduce((n, level) => n + level.rendered, 0), published: levels.reduce((n, level) => n + level.published, 0) };
  });
}
