# YouTube Monetization & AI Disclosure Guidelines (2026)

Check every episode against these rules before uploading to YouTube for YouTube Partner Program (YPP) monetization.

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
   - *How we stay compliant:* record **human voiceover** (`voice/<ep>/`) rather than publishing raw TTS. Treat local Kokoro TTS as a private timing/preview draft only.

## 2. Altered or Synthetic Content Disclosure Label
Per YouTube Help (`support.google.com/youtube/answer/14328491`):

- **Disclosure is NOT required** for:
  - Clearly non-realistic visuals such as code-rendered technical diagrams, UI/protocol animations, and infographics.
  - Production aids such as LLM-assisted research, scripting, captions, or audio cleanup/normalisation.
- **Disclosure IS required** for:
  - Realistic synthetic video, images, or audio that a viewer could mistake for real footage, a real event, or a real person's voice/likeness.
- **Practical rule for this channel:** Do not generate photorealistic AI B-roll, deepfake news clips, or fake human faces/voices. Combine original code-rendered diagrams + your own real voiceover + real screen captures/specs.

## 3. Pre-Upload Episode Checklist
- [ ] Human voiceover merged from `voice/<ep>/` (0 TTS cues in final publish render).
- [ ] Every technical claim, version, header, and date verified against primary sources; sources shown on the closing frame and pasted into the YouTube description.
- [ ] Visual layout varies across scenes and introduces fresh subject-specific artifacts compared to prior episodes.
- [ ] No burned-in subtitle boxes (upload `out/<ep>-*.srt` as YouTube Closed Captions instead).
- [ ] Audio normalised to ~−16 LUFS, 48 kHz stereo; 1080p 30 fps H.264 verified via `ffprobe` + frame inspection.
- [ ] Original, specific title, and the thumbnail typeset from the series template ([thumbnail-template.md](thumbnail-template.md)); both reflect the actual technical substance (no clickbait).
- [ ] The whole upload set is there before anything is called done: the film, its captions, the thumbnail and `build/<ep>/youtube/package.md` ([youtube-upload.md](youtube-upload.md)).
