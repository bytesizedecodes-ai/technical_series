---
name: youtube-publishing-and-monetization
description: Prepare a complete, accurate YouTube Studio upload package for a verified episode, including title, description, chapters, tags, playlist suggestions and policy checks. Use after final master verification and before the user uploads.
---

# YouTube Publishing and Monetization

## Objective
Prepare the metadata and upload instructions needed to publish the finished technical episode. Ensure every statement in the package matches the final video and the current YouTube requirements.

## Activation
Use after final render and verification. This skill prepares the package; the user performs the upload unless explicitly authorised through a supported workflow.

## Required inputs
- verified final MP4 and SRT;
- approved title and thumbnail;
- final script and actual timeline;
- course/playlist structure;
- `youtube-upload.md` and `youtube-monetization.md`;
- `AGENTS.md`;
- current platform guidance when requirements may have changed.

## Workflow

### 1. Inspect final deliverables
- Confirm the final master and captions exist.
- Use the final timeline to derive chapter timestamps.
- Ensure metadata describes the final cut, not an earlier script version.
- Confirm title and thumbnail match the approved Gate 1 package.

### 2. Create title and description
- Use the approved title unless the user requests alternatives.
- Write a concise opening description that explains the episode's value.
- Summarise the actual concepts taught.
- Include prerequisites or related episodes when verified.
- Add source links when appropriate and permitted.
- Do not include private repository paths, local machine details, owner identity or unapproved external links.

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
- Do not promise monetization approval, reach, ranking or revenue.

### 6. Final package review
Confirm the package is consistent with the final video, captions and thumbnail. Identify any setting the user must select manually in YouTube Studio.

## Output contract
Create `build/<ep>/youtube/package.md` containing:
- final title;
- description;
- chapters with verified timestamps;
- relevant tags;
- playlist/course placement recommendation;
- captions file;
- thumbnail file;
- upload settings checklist;
- disclosure/policy notes;
- primary sources and any viewer-facing links approved for this episode.

Follow the existing `youtube-upload.md` structure if it specifies a format.

## Quality checklist
- [ ] Metadata matches the final master.
- [ ] Title and thumbnail are approved.
- [ ] Description contains no personal or repository details.
- [ ] Chapters use actual final timestamps.
- [ ] Tags are relevant and not stuffed.
- [ ] Playlist placement matches the curriculum.
- [ ] Captions and thumbnail paths are correct.
- [ ] Policy notes distinguish requirements from recommendations.
- [ ] AI-related statements are accurate and not presumptive.
- [ ] No monetization or performance guarantee is made.
- [ ] User is clearly told which steps remain in Studio.

## Boundaries
- Do not modify the final video, script or thumbnail.
- Do not upload or publish without explicit user authorisation and a supported action.
- Do not invent viewer-facing URLs or external links.
- Do not promise monetization, ranking or revenue.
- Do not make optional disclosure decisions for the user.
