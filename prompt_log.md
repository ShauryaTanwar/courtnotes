# Prompt log

Tool used: Codex

Date: 2026-11-20
The user prompt below is recorded verbatim, including its backslashes. No earlier prompts are reconstructed here.

```text
Prepare this repository for developing CourtNotes. For this session,\
set up the default Expo starter; do not implement CourtNotes yet.\
\
Read SPEC.md and any applicable project instructions. Preserve SPEC.md,\
the existing .git directory, and all existing commit history.\
\
Check Node.js and npm. The assignment requires Node 22.13 or newer;\
also verify the actual generated Expo project's requirements.\
\
Create an Expo starter using npx create-expo-app@latest without a\
\--template flag. Because this repository already contains SPEC.md,\
generate it in a new temporary sibling directory, then copy its\
contents into this repository's root. Exclude the generated .git\
directory and preserve all existing project documents.\
\
Keep the starter's example screens. Read any generated AGENTS.md\
before further work. Install dependencies, identify the actual Expo\
SDK, and run the available type and lint checks. Report existing\
starter errors accurately.\
\
Commit the starter separately with the message:\
"Add Expo starter before CourtNotes implementation"\
\
Explain briefly:\
\- How React Native differs from a website.\
\- How the starter's screens and \_layout.tsx work.\
\- What state and useState mean.\
\
Give me the exact terminal commands to sign into Expo and start the\
development server for Expo Go on my iPhone. I will enter credentials\
myself. Explain same-Wi-Fi setup and the tunnel fallback.\
\
Save this prompt verbatim in prompt_log.md, identifying Codex as the\
tool used. Do not invent other prompts or claim phone testing.\
\
Stop when the starter is ready for me to test on my iPhone.
```
