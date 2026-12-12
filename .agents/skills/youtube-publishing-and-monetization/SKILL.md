---
name: youtube-publishing-and-monetization
description: Prepare a complete, accurate YouTube Studio upload package for a verified episode, including title, description, chapters, tags, playlist suggestions and policy checks. Started in Pass 3 while the master renders and finished against the verified master, before the user uploads.
when_to_use: Use in Pass 3, once Gate 2 has approved the scenes: start the package while `npm run render` runs, complete it against the verified master, and re-check it after Suren's feedback. Also whenever a title, description, chapter list or Studio setting of an episode is revised. The package format and the policy checklist are fixed: references/youtube-upload.md and references/youtube-monetization.md are their authority.
---

# YouTube Publishing and Monetization

## Objective
Prepare the metadata and upload instructions needed to publish the finished technical episode. Ensure every statement in the package matches the final video and the current YouTube requirements.

**The package format and the policy checklist are fixed.** [references/youtube-upload.md](references/youtube-upload.md)
— the three files, the five sections of `build/<ep>/youtube/package.md`, the Studio settings — and
[references/youtube-monetization.md](references/youtube-monetization.md) — the 2026 monetization categories,
the disclosure rules, the pre-upload checklist — are authoritative; they lived in the `technical-video` skill
until 2026-12-12. Nothing on this page relaxes them.

## Activation
Use in Pass 3, after Gate 2 has approved the scenes. **Start the package while the master renders**, so
Suren's review of the film is the only thing left before he uploads; complete it against the verified master
and re-check it after his feedback. This skill prepares the package; Suren performs the upload. It never
stands in for a gate: the package is prepared *for* Gate 3, never instead of it.

## Required inputs
- the master as rendered and then verified — the film and its captions in the episode's upload folder (`technical-video-render-and-verify`);
- the title approved at Gate 2 (recorded in the brief) and the approved thumbnail `thumbnail.png` in the upload folder;
- the final script and the `timeline.json` the master was built from;
- the course structure (`docs/curriculum/cryptography.md`), for the playlist and the episode's place in it;
- the narration source, as the last voice build reported it (`technical-voice-production`);
- [references/youtube-upload.md](references/youtube-upload.md) and
  [references/youtube-monetization.md](references/youtube-monetization.md);
- `AGENTS.md`;
- current platform guidance when requirements may have changed.

## Workflow

### 1. Inspect final deliverables
- Confirm the final master and captions exist.
- Use the final timeline to derive chapter timestamps.
- Ensure metadata describes the final cut, not an earlier script version.
- Confirm title and thumbnail match what Suren approved at Gate 2.

### 2. Create title and description
- Use the approved title unless the user requests alternatives.
- Write a concise opening description that explains the episode's value.
- Summarise the actual concepts taught.
- Include prerequisites or related episodes when verified.
- Add source links when appropriate and permitted.
- Do not include private repository paths, local machine details, owner identity or unapproved external links.
- The description follows the reference exactly: the thesis, **Chapters**, the **knowledge check** (three
  questions, one per key beat, answered nowhere on screen), the episode's **terms** in plain words, the
  primary sources at the end — under YouTube's 5,000-character limit.
- The film's bridge cue promises that the description holds every source and a plain definition of every
  term the viewer just heard. The description keeps that promise before the package is called done.
- Nothing personal, by Suren's rule in `AGENTS.md`: no name, repository, project path, local path or site
  address, and a viewer-facing link only when he gives it for this episode.

### 3. Generate chapters
- Derive timestamps from the final timeline/video.
- Use meaningful, accurate chapter labels.
- Ensure timestamps are chronological and valid.
- Do not invent timestamps or chapters based on estimated script duration.

### 4. Prepare tags and categorisation
- Use a concise set of relevant topic, technology and course tags.
- Avoid unrelated trending keywords, competitor names or keyword stuffing.
- Recommend playlist/course placement based on the actual curriculum.

### 5. Check platform requirements and disclosures
- Follow the repository's monetization reference.
- Check current YouTube policies or Studio requirements when the rule is time-sensitive or has changed.
- Distinguish mandatory platform requirements from recommendations.
- Describe AI-assisted production honestly where disclosure is required or relevant. Do not make the disclosure decision on the user's behalf when it is optional.
- Keep three kinds of statement apart in the package, as the monetization reference's *What the package
  separates* says: mandatory platform requirements, recommended channel practices, and the decisions that
  are Suren's (the altered-content box, visibility and publish time, a viewer-facing link).
- Do not promise monetization approval, reach, ranking or revenue.

### 6. Final package review
Confirm the package is consistent with the final video, captions and thumbnail. Identify any setting the user must select manually in YouTube Studio.

## Output contract
Create `build/<ep>/youtube/package.md` in the structure of
[references/youtube-upload.md](references/youtube-upload.md) — one section per field of Studio's details
page, in this order, each ready to copy:

1. Title — the one to use and two alternatives, under 60 characters;
2. Description — thesis, chapters, knowledge check, terms, primary sources;
3. Tags — 8 to 12;
4. Thumbnail — `thumbnail.png` in the episode's upload folder, and its title lines;
5. Studio settings — the reference's table, filled in for this episode, with the decisions that are
   Suren's marked as his (altered content, visibility and publish time).

The package also names the three files to upload (the film, its captions, the thumbnail) and any
viewer-facing link Suren approved for this episode. No other package format is invented.

## Quality checklist
- [ ] Metadata matches the final master.
- [ ] Title and thumbnail are approved (Gate 2).
- [ ] Description contains no personal or repository details.
- [ ] Chapters use actual final timestamps.
- [ ] Tags are relevant and not stuffed.
- [ ] Playlist placement matches the curriculum.
- [ ] Captions and thumbnail paths are correct.
- [ ] Policy notes distinguish requirements from recommendations.
- [ ] AI-related statements are accurate and not presumptive.
- [ ] No monetization or performance guarantee is made.
- [ ] User is clearly told which steps remain in Studio.
- [ ] The whole upload set exists — the film, its captions, the thumbnail and the package; nothing is
      called done without all four (the pre-delivery checklist in `AGENTS.md`).
- [ ] The description holds what the bridge cue promises: every source, and a plain definition of every term.
- [ ] The narration source in the package is what the last voice build reported.
- [ ] Gate 3 is still Suren's: he watches and approves the master, then uploads it himself.

## Boundaries
- Do not modify the final video, script or thumbnail.
- Do not upload or publish without explicit user authorisation and a supported action.
- Do not invent viewer-facing URLs or external links.
- Do not promise monetization, ranking or revenue.
- Do not make optional disclosure decisions for the user.
