# Flexible learning edition

Composition: LearningEdition. Input props extend FullPilot with an ordered segments array. Default is one bilingual story. Story duration is currently 300 seconds for this pilot; future episodes must supply their own duration through a reusable episode adapter.

Example segments (illustrative, not approved lesson):
```json
{"segments":[{"kind":"story","mode":"ja"},{"kind":"story","mode":"bilingual"},{"kind":"recall","seconds":10,"prompt":"What does 財布 mean?","answer":"Wallet","revealSeconds":5}]}
```
Pass approved lines and audioFolder in the same props JSON for voiced playback. Recall is currently silent text, not a finished creative design. The answer appears after revealSeconds. No fixed total runtime. Remotion calculateMetadata derives frame count from the segment list.

Render locally from engine or adapt cloud workflow to select LearningEdition and supply props. Existing cloud preview still renders FullPilot; no learning-edition cloud render is verified yet. Claude must apply learning visual direction to final creative design. Do not publish without gates.
