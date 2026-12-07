# The Making of a Presence

The homepage mounts this browser-only experience in **Atelier Manifesto → Sartorial Architecture**. The approved pane, choreography and renderer are isolated from the rest of the website. The checked-in bundle loads only when a visitor approaches the section, and the story photographs load on demand.

To rebuild the browser bundle from this directory, install the pinned dependencies with `npm ci` and run `npm run build`. The resulting bundle belongs in `frontend/public/atelier-20261207/` along with the versioned manifest and photographs. Rebuild and verify the section whenever its source changes.
