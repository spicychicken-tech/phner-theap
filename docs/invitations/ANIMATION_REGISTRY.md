# Motion presets

The current Lotus preview handles its envelope opening locally, supports skip, checks reduced motion on entry and offers details when its video fails. The central motion registry remains planned.

| Purpose | Proposed IDs |
| --- | --- |
| Opening | envelope-open, royal-doors, curtain-reveal, gift-box-open, page-turn, digital-portal |
| Content reveal | fade-up, fade-in, slide-in, stagger-reveal, spring-bounce, text-mask |
| Botanical and celebration | floral-bloom, falling-petals, confetti-burst, gentle-sway |
| Decorative effects | golden-glow, gold-shimmer, svg-draw, parallax, mesh-gradient, neon-pulse, floating, twinkle |

Each registered preset owns its implementation and reduction behavior. Store trigger (load, scroll, click or continuous), bounded duration and delay in milliseconds, easing key, intensity, direction, repeat count, stagger and viewport behavior. Use intersection visibility to pause continuous effects. Reduced motion must reveal final content immediately. Test skip, missing media, keyboard access and navigation away during playback.
