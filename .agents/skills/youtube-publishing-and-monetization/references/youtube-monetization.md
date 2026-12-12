# YouTube Monetization & AI Disclosure Guidelines (2026)

Check every episode against these rules before uploading to YouTube for YouTube Partner Program (YPP) monetization.

This is the series' own checklist and it is authoritative here. Its policy lines were checked on 2026-12-11;
YouTube's rules are time-sensitive, so re-check the official pages named below whenever an upload is
prepared, and write the date of the check into the package. Never rely on remembered policy where the
current guidance can be read.

## 1. The Three 2026 YPP Monetization Categories
In July 2025 YouTube renamed "repetitious content" to "inauthentic content", and in July 2026 refined enforcement into three explicit demonetization buckets (official policy: `support.google.com/youtube/answer/1311392`):

1. **Generic or Repetitive Content**
   - *What triggers it:* mass-produced, templated videos reusing the same layout, script formula, or stock visuals with little original insight.
   - *How we stay compliant:* every episode teaches a concrete mechanism using real primary-source artifacts (headers, code, specs, tables, sequence diagrams) with varied scene geometries tailored to the topic — never a static slide template or generic listicle.
2. **Unsatisfying or Off-putting Content**
   - *What triggers it:* clickbait titles/thumbnails or padded intros that fail to deliver real substance.
   - *How we stay compliant:* open immediately on the concrete technical thesis (no fluff intro, no recap padding, no subscribe begging), deliver verifiable mechanics, and cite primary specifications on screen and in the description.
3. **AI Personas Related to Sensitive Topics**
   - *What triggers it:* synthetic "expert" avatars/voices presenting as authorities.
   - *How we stay compliant:* the narration is **Suren's own cloned voice**, generated locally from his reference recording — never a synthetic persona or a preset speaker — and his own recordings in `voice/<ep>/` replace the clone for their cues whenever he drops them in. Whether he ticks YouTube's altered-content box for his own clone is his decision, not ZCode's.

The first bucket is why scene geometry, layouts and real subject artifacts vary from episode to episode while
the visual language stays identical (the anti-repetition rule in `AGENTS.md`; the storyboard skill applies it).

## 2. Altered or Synthetic Content Disclosure Label
Per YouTube Help (`support.google.com/youtube/answer/14328491`):

- **Disclosure is NOT required** for:
  - Clearly non-realistic visuals such as code-rendered technical diagrams, UI/protocol animations, and infographics.
  - Production aids such as LLM-assisted research, scripting, captions, or audio cleanup/normalisation.
- **Disclosure IS required** for:
  - Realistic synthetic video, images, or audio that a viewer could mistake for real footage, a real event, or a real person's voice/likeness.
- **Practical rule for this channel:** Do not generate photorealistic AI B-roll, deepfake news clips, or fake human faces/voices. Combine original code-rendered diagrams + Suren's own voice (his clone, or his own takes in `voice/<ep>/`) + real screen captures/specs.

## 3. Review principles
- Do not promise monetization approval, reach, ranking or revenue — not to Suren, not in a package.
- Every episode is substantive, accurate instruction with a meaningful visual explanation; that is what
  separates it from repetitive or mass-produced presentation.
- Avoid reused material without the rights and the context to use it; use properly licensed assets and keep
  a record of where each came from.
- Be truthful about synthetic or altered media and follow the platform's disclosure requirements (section 2).
- Do not decide optional personal disclosures on the creator's behalf.

## 4. Pre-Upload Episode Checklist
- [ ] Narration source stated honestly in the report: Suren's cloned voice, his own takes from `voice/<ep>/`, or which cues of each.
- [ ] Every technical claim, version, header, and date verified against primary sources; sources shown on the closing frame and pasted into the YouTube description.
- [ ] Visual layout varies across scenes and introduces fresh subject-specific artifacts compared to prior episodes.
- [ ] No burned-in subtitle boxes (upload the episode's `<slug>.srt` as YouTube Closed Captions instead).
- [ ] Audio normalised to ~−16 LUFS, 48 kHz stereo; 1080p 30 fps H.264 verified via `ffprobe` + frame inspection.
- [ ] Original, specific title, and the thumbnail typeset from the series template ([thumbnail-template.md](../../youtube-thumbnail-and-title/references/thumbnail-template.md)); both reflect the actual technical substance (no clickbait).
- [ ] The whole upload set is there before anything is called done: the film, its captions, the thumbnail and `build/<ep>/youtube/package.md` ([youtube-upload.md](youtube-upload.md)).

## What the package separates
In `build/<ep>/youtube/package.md` ([youtube-upload.md](youtube-upload.md)) keep three kinds of statement
apart, so nothing reads as more than it is:

1. **Mandatory platform requirements** — the file formats and sizes, the character limits, the audience setting.
2. **Recommended channel practices** — chapters of our own with automatic chapters off, the course playlist,
   the category.
3. **Decisions that are Suren's** — the altered-content box, the visibility and publish time, a viewer-facing link.
