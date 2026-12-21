# Square profile

Open preview.html in a browser. The MP4 starts muted and loops inline. Use the speaker control for sound and fullscreen for the uncropped video. Light and Dark switch themes. Motion toggles animation.

## Personalize

Only edit profile/config.json. The profile is configured for hanhus. You can change the name (1–8 Latin letters), role, location, four About Me labels and descriptions, tools (up to 16), and four project records. Use full https URLs for projects and socials. Email takes a plain address. Missing GitHub links use the username and repo names. Other empty links are placeholders.

Place a portrait under profile/ and set photo to its filename. For precise face framing, set crop to an object with left, top, width and height in pixels. Leave crop null for a centered square photo. The header embeds the portrait and animates it with a subtle zoom and fade.

The supplied video and its poster are local. The README displays a muted looping WebP banner linked to the MP4. Reduced motion selects a still poster. GitHub may show a file page or offer a download. Only publish media you have permission to share. To omit it, set video to null and remove scene.mp4, scene.webp and cover.jpg before committing.

## Build with Node.js 24

    npm ci
    npm run fetch
    npm run render
    npm test
    npm run preview

Visit http://127.0.0.1:4173 or open the regenerated preview.html directly. Fetch uses the GITHUB_TOKEN environment variable. Never put tokens in config.json. Without a matching cached snapshot the renderer uses labeled samples. GitHub Actions refreshes the README and cards daily, manually or after profile changes. Include the hidden .github directory and package-lock.json in the profile repo.

Activity counts use GitHub's default contributions window for commits, PRs and issues. Stars and repo counts cover owned public repos. Language percentages aggregate bytes across non-forks and use largest-remainder rounding. Streaks use the returned calendar, allowing today to remain unfinished. The calendar can truncate runs at its oldest day. Followers are fetched into the ignored JSON cache.

JetBrains Mono is bundled in subsets under the SIL Open Font License in FONT-LICENSE.txt. Brand icons come from Simple Icons. Brand rights belong to their owners.
