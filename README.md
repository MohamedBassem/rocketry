# Rocketry

A 3D rocket and aeroplane game that runs in the browser. Launch five rockets, reach orbit, release satellites, and fly a plane around Earth.

It is plain HTML, CSS and JavaScript with no build step. three.js r160 and the fonts load from public CDNs.

Play it: https://mohamedbassem.github.io/rocketry/

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Add `?fps` to the address to see frames a second and the picture size. The game lowers the picture size by itself on slower devices.

When you change a script or the styles, raise the `?v=` number on every line in `index.html`, so that browsers fetch the new files together.

## Files

- `index.html`, `style.css`: the page and its look
- `js/main.js`: flight, camera, screens
- `js/physics.js`: gravity, orbits, launch planning
- `js/progress.js`: money, cards, milestones, and saving
- `js/plane.js`, `js/wreck.js`, `js/sats.js`: aeroplane, crashes, satellites
- `js/world.js`, `js/site.js`, `js/models.js`, `js/parts.js`: Earth and sky, launch site, rockets, engines and tanks
- `js/missions.js`: the five orbit missions
- `js/menu.js`, `js/facts.js`, `js/icons.js`: menus, facts, icons
- `img/`: Earth maps

Progress is saved in the browser's localStorage, on that device only.
