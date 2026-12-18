# Kōenji Station

**Play without installing anything:** choose **Code → Download ZIP** on GitHub, extract the ZIP, and double-click **Koenji.html**. Use a current browser with hardware acceleration. The portable file includes the scene, fonts and sounds, and runs offline. Allow a few seconds for the first view to load. GitHub previews the HTML as source; open the downloaded copy to play.

Click the view to start mouse look and sound. **G** walks from the Chūō Rapid island to a waiting local train. **P** shows where you are on all three levels. **C** follows the original 20-second platform walk. Take over either tour by walking or clicking.

## Explore on foot

- **Find the transfer.** From the name sign, walk past the drinks machines and seats. Go around the escalator opening to the far end, turn around and step on the descending side. At the bottom follow the signs for 1・2 to reach the other island. For the stairs, start [here](Koenji.html?view=stairs) facing the descent.
- **Find the ticket gates.** Walk to the middle of the transfer level and follow the yellow 出口 sign down to 1F. A shortcut is to press G and take over about 19 seconds in, when the camera looks toward the exit. Walk through any of the eight fare lanes to reach the north–south passage, ticket machines and shops.
- **Ride the lifts.** Approach the doors on 1F or the platform and wait for them to open. Walk to the centre and stand clear of the threshold. The lift carries you directly between 1F and 2F. Leave through the opposite door, or stay inside and press E or tap to go back.
- **Look around the shops.** Walk into the bakery, convenience store and café. The flower market, sweets counter and station office can be viewed from the passage. At each end a folding barrier keeps you inside the covered station. Watch the buses from there or look down from the platforms.
- **Board a train.** Wait for the platform and train doors to open fully, then walk across a yellow sill. Explore adjoining cars through the gangways. Rapid cars 4 and 5 have upper and lower decks. Your train waits until you step back onto the platform. Other trains continue to run.

## Controls

| Input | Action |
| --- | --- |
| Click and move the mouse | Look around. Drag to look if mouse capture is unavailable. |
| WASD or arrows | Walk at 1.4 m/s |
| Shift while moving | Run at 3 m/s |
| Esc | Release the mouse, interrupt a tour or close a panel |
| P | Open the station plan. Drag to pan, use + and − to zoom, 0 to fit or the target button to find yourself. |
| G | Start or stop the 46-second guided transfer |
| C | Start or stop the 20-second reference walk |
| E or tap inside the lift | Request a return trip after arrival |
| T | Skip to the next nearby arrival, departure cue or passing service |
| M | Enable or mute sound |
| L | Set time, pause the sun, change day length or adjust volume |
| R | Return to the opening view and restart rail traffic |
| Q | Cycle High, Balanced and Low |
| F | Toggle fullscreen on supported devices |
| Touch | Move with the left thumbstick and drag elsewhere to look. Tap the stairs for the transfer or play for the short tour. |

The eye height is 1.58 m. Reduced motion in your operating system turns off the small step movement. The sky opens at **17:27**. At the default rate of 3×, a full day takes eight real hours. Select **24 h** for real time. The sun, animated clouds, road traffic and service timetable have separate controls or clocks. Pausing the sun leaves the station running.

## Starting points

These links open different places in the same walkable model. For the development server, add the matching query to [localhost](http://127.0.0.1:5173/). For example, open [the ticket gates](http://127.0.0.1:5173/?view=gates) or [the north plaza at night](http://127.0.0.1:5173/?view=plaza-north&hour=21&paused).

| Area | Open in the offline copy |
| --- | --- |
| 2F platforms | [Rapid](Koenji.html?view=platforms&hour=12) · [Local](Koenji.html?view=local-stairs&hour=11) · [Departure sound](Koenji.html?view=trains) · [Vending machines](Koenji.html?view=vending) |
| Trains | [E233 rapid](Koenji.html?view=carriage) · [E231 local](Koenji.html?view=carriage-local) · [Green Car upstairs](Koenji.html?view=green-upper) · [Downstairs](Koenji.html?view=green-lower) |
| Transfer floor | [Rapid entrance](Koenji.html?view=transfer) · [Landing](Koenji.html?view=landing) · [Exit](Koenji.html?view=mezzanine) |
| Lifts | [Platform](Koenji.html?view=lift-entry) · [Inside](Koenji.html?view=lift) · [1F](Koenji.html?view=elevator) |
| Ticket hall | [Fare lanes](Koenji.html?view=gates) · [Ticket machines](Koenji.html?view=tickets) · [Concourse](Koenji.html?view=hall) · [Escalators](Koenji.html?view=escalators) |
| Public passage | [Shops](Koenji.html?view=shops) · [Bakery](Koenji.html?view=bakery) · [Café](Koenji.html?view=cafe) · [NewDays](Koenji.html?view=newdays) · [Flowers](Koenji.html?view=flowers) · [Sweets](Koenji.html?view=sweets) |
| Outside views | [North bus stop](Koenji.html?view=buses) · [South bus stop](Koenji.html?view=buses-south) · [South plaza](Koenji.html?view=plaza&hour=14) · [North plaza](Koenji.html?view=plaza-north&hour=21) · [Hotel](Koenji.html?view=hotel) |
| Light | [Noon](Koenji.html?hour=12) · [Sunset](Koenji.html?hour=18.5) · [Night](Koenji.html?hour=22) |

## How closely it matches


The public route follows the published Kōenji station plans, car-position diagrams and photos. The two staggered islands share an intermediate transfer level above the ticket hall. Platform 1 is on the south side and 4 on the north. The numbering and service directions follow the real station where they differ from the supplied animation. The opening camera looks west toward Asagaya.

| Track | Simulated weekday service |
| --- | --- |
| 1 | Chūō–Sōbu local toward Mitaka |
| 2 | Chūō–Sōbu local toward Shinjuku and Chiba or Tsudanuma |
| 3 | Chūō Rapid toward Tachikawa, Takao or Ōme |
| 4 | Chūō Rapid toward Shinjuku and Tokyo |

Twelve services, including two through trains, repeat over 280 seconds before any boarding delays. The departure bookmark waits for input so you can hear the sequence from the beginning. The soundscape combines field recordings from Japan with synthesized cues and spatial mixing. It approximates Kōenji's sound and timetable.

The surrounding blocks use 1,055 building records and 77 road shapes adapted from MLIT's 2023 PLATEAU Suginami survey. The model includes surveyed roof and wall detail on 226 buildings. Some records were trimmed, replaced or hidden around the custom station and moving traffic. The station structure, trains, shop fittings, nearby landmarks and signs are built in code. The model uses eight CC0 photographs as travel posters and captures reflections from the scene itself.

The references span different years. Dimensions, hidden surfaces, shop displays, lift interiors and parts of the streetscape were inferred. Private rooms, restroom interiors, pedestrians, purchases, street access and trips beyond the station are outside this model. Further work would benefit most from measured interior dimensions, matched on-site photos, local recordings with permission and profiling on more phone and laptop GPUs.

See **[SOURCES.md](SOURCES.md)** for plans, photographs, map data, modifications and credits, [sound credits](src/audio/CREDITS.txt) for individual recordings, and [THIRD-PARTY.txt](THIRD-PARTY.txt) for the licenses also embedded in the portable file.

## Run the source

Use Node.js 22.12+ or 24. From the project directory run

```sh
npm ci
npm run dev
```

Open the address printed by Vite, usually [127.0.0.1:5173](http://127.0.0.1:5173/). Installing dependencies needs internet access unless npm already has them cached. The scene needs no API keys or remote assets.

```sh
npm run build
npm run preview
```

The build writes a static site to `dist/`, a standalone `Koenji.html` and the credits file. Preview serves the static site. The project includes all runtime assets needed to play.

### Rendering and performance

Three.js r187 uses WebGPURenderer with a WebGL 2 fallback. The scene combines a moving directional sun and rectangular shadow maps, baked occlusion volumes, local HDR reflections, atmospheric scattering, ACES tone mapping and procedural surface wear. Reversed depth improves stability on distant facades. WebGL 2 devices without clip control use logarithmic depth.

| Preset | Max pixels | Rendering |
| --- | ---: | --- |
| High | 2.88 million | 4× MSAA, 16-sample screen-space ambient occlusion, bloom and FXAA blend |
| Balanced | 1.65 million | 8-sample ambient occlusion, bloom and FXAA |
| Low | 0.82 million | FXAA, baked contact shading, reduced distant detail and simpler reflections |

Q changes the rendering budget immediately. Reload to rebuild the shadow atlas and load reflection data at the selected preset. Try [WebGL 2 on Low](http://127.0.0.1:5173/?webgl&quality=low) if the GPU struggles. The offline build intentionally packages the renderer and assets together, so Vite may warn about the size of the JavaScript bundle.

### Tests, lighting and exports

Browser tools use Playwright Core and a local Chrome installation. Set `BROWSER_CHANNEL` to `msedge` for Edge. The movie exporter requires H.264 and AAC encoding. The optional lighting bakes use WebGPU. Normal builds use the supplied bakes.

| Command | What it does |
| --- | --- |
| `npm test` | Test geometry, navigation, light, services, door positions, signs and road traffic |
| `npm run test:browser` | Build and exercise desktop and touch controls, boarding, lifts, shops, paths, sound and rendering |
| `node tests/browser.mjs --offline` | Run the browser suite with networking disabled on the built portable scene |
| `npm run test:depth` | Check 128 fixed views at seven depth settings on the default renderer and two WebGL 2 configurations |
| `npm run occlusion` | Rebuild the ambient shading volumes after structural edits |
| `npm run probes` | Recapture local reflection views. Run `npm run build` afterward to package them. |
| `npm run photos` | Regenerate the nine photo pairs from the build and the credited images in the existing guide |
| `npm run compare` | Regenerate the original frame study from the build and the references in its viewer |
| `npm run export:tour` | Original 20-second walk, 1080p60 |
| `npm run export:station` | 132-second station film with a lift ride and a full transfer, 1080p30 |
| `npm run export:streets` | 50 seconds around the two plazas, 1080p30 |
| `npm run export:trains` | 75-second train film, 1080p30 |

For new Japanese or Korean glyphs, see the font subsetting instructions in `scripts/font.py`. The scripts `album.mjs` and `horizon.mjs` in the same folder document the optional source inputs for the poster atlas and background buildings. In the code, positions are in metres. Positive x points north, and increasing s runs west along the line (s = −z).

