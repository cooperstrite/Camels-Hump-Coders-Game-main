# Summit Quest

A hand-illustrated 3D climbing adventure for the [Camel’s Hump Coders](https://camelshumpcoders.org/). Play as the team’s little trail robot, make friends, and return three sun gears to the beacon on Camel’s Hump.

## Play locally

From this directory run `python3 -m http.server 8127 --bind 127.0.0.1` and open [the game](http://127.0.0.1:8127/). [Meet the Crew](http://127.0.0.1:8127/index.html#crew) opens the rotatable character models. It’s also available through **How to Play** and the pause menu.

For a static website, serve `index.html`, `style.css`, `src/`, `vendor/` and `assets/` together over HTTP or HTTPS. The game uses WebGL 2, ES modules, and Web Audio. All runtime assets are local. No account, keys or build step are required. Directly opening the HTML from a filesystem can block module and mesh loading.

## Adventure and Free Play

A new Adventure opens on the flower-covered overlook. **Skip intro** gets you right onto the trail. **Pause → Replay intro** plays the 27-second in-engine film again without changing your save.

The climb follows 12 chapters. The journal lists the current objectives and the compass points along the trail or toward the nearest missing item. The pennant rope disappears once the task is complete. The game saves after each task, during each puzzle and every few seconds while exploring. Adventure and Free Play use independent browser saves. The previous short version’s save stays in its original slot. When entering the longer edition for the first time, friends and side rewards carry over. The new route, sun gears and main quests start over.

| Chapters | Objectives |
| --- | --- |
| Huntington Meadow and Brush Brook | Wave to the chicks, repair a power grid, gather amber, route the mill rover and find the first sun gear. |
| Maple Hollow and Burrows Trail | Collect syrup and acorns, play the chimes, jump through hoops and repair a delivery bot. |
| Fern Glen and Firefly Cavern | Rescue scouts, defeat a crowned shade and shine a light on the blue crystals. |
| Crystal Falls and Spruce Steps | Lead a rover out of the cave, recover the second gear and find the lost patrol. |
| Windy Ridge and Hut Clearing | Find the scattered chicks, send a signal, stock the shelter and reclaim the last gear from two guardians. |
| Long Trail and Alpine Garden | Defeat the Storm King, find the sunstones, play the mountain song, repair the last circuit and reach the summit. |

Pulse beside a trail computer to open one of 15 puzzles. Rotate the wire pieces, queue rover moves or match the notes. The hints work with sound muted. Light breaks a crowned shade’s shield. Jump the red waves and use repeated pulses. The robot recharges at a checkpoint if it runs out of hearts. Reaching the summit wins the game. You can keep playing afterward.

### Free Play and building

Free Play starts at Flower Hill. Walk in any direction across the valley, visit eight destinations, explore the full mountain and make friends without completing the Adventure objectives. **Journal → Map & Travel** lets you visit the valley, mountain trailheads and your own tents. Gold squares mark supply crates on the valley map.

Start with one kit. Use Pulse near a flagged crate to recover another. Open the wrench menu to build a solar charger, a tent or a pulse tower. Pack a nearby building to recover its kit. In Free Play two kits build a reusable trail rover. Press **V** or use **Drive** and **Pack** to switch between driving and walking. It folds up at the cave entrance. The battery gauge estimates remaining running or driving distance. You can still move on low charge. Rest, pick flowers, finish objectives or visit your campsite to recharge.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | WASD or arrow keys | Thumbstick |
| Look around | Drag or Q and E | Drag the landscape |
| Jump | Space | Jump |
| Wave and befriend | Z | Wave |
| Battle, open crates, operate consoles and light lanterns | X | Pulse |
| Flashlight | F | Light |
| Build | B | Wrench |
| Drive or pack the rover | V | Drive or Pack |
| Journal and travel | M | Book |
| Pause | Esc or P | Pause |

Wave near a paw mark to make a friend. Maple draws flowers closer, Clover helps you jump, Fern speeds up your walk, Pip extends your shield, Lux boosts your flashlight, and Rivet widens your pulse. All six keep helping even when you pick another hiking buddy. The companions run local steering, idle and follow behaviors without a network connection. The sounds are synthesized creature calls, electronic chirps and music, with no spoken dialogue.

## Artwork and 3D files

- [TrailBot.sc](models/TrailBot.sc) is the editable SolidCraft source. It contains 112 individually named solids, including the blue and gold chest badge.
- [trail-bot.glb](assets/trail-bot.glb) is the optimized, articulated game model. Its 14 nodes have local pivots for the body, visor lights, head, emblem and each moving limb segment. The game applies animation poses and ink shading at runtime.
- To rebuild the GLB, export the SolidCraft design to OBJ with its companion MTL. Install `meshoptimizer@0.23.0` as a development dependency, then run `node tools/build-avatar.mjs /path/to/TrailBot.obj` with Node 24. Keep the part names because their prefixes select the animation pivots.
- [Wildlife](src/wildlife.js) uses curved cross sections, smoothly interpolated normals and layered markings. [Characters](src/characters.js) contains the robot animation, mechanical friends and shades. [Story](src/story.js) directs the camera and timed sound cues. [Cover art notes](docs/cover-art.md) contain the image-generation prompts.
- Run `node --test tests/game.test.mjs` to test the route, abilities, collectibles, saves and model. No test dependencies are needed.

## Vermont and credits

The [Spare Parts Summit reference](https://claude.ai/artifact/L6dUJkKwrYYVjDP9Y7NcC6) and the user’s screenshot inspired the wider camera, amber afternoon lighting, battery meter, crate hunt and construction elements. Summit Quest uses original designs, including a ready-to-build rover and three camp structures.


The user supplied the team’s mascot image from the [team homepage](https://camelshumpcoders.org/). The illustration guided the cream shell, gold antenna, green visor, claw hands, and blue and gold Python mark. The landscape and tall title paintings are original generated interpretations of that reference.

The route draws on the [Green Mountain Club’s Burrows Trail description](https://greenmountainclub.org/hikes/burrows-trail/) and [Vermont State Parks trail map](https://www.vtstateparks.com/sites/stateparks/files/documents/camels_hump_trails.pdf). The western approach passes through forest to Hut Clearing, then follows the Long Trail toward the exposed 4,083-foot summit. The playable distances are compressed. The valley, river bends, covered bridge, village, cave, barn, shelter, beacon and quest locations are artistic interpretations. The in-game map and distances are for play. Elevations in the journal are interpolated for play. Use official trail information for hiking.

The distant ridges use [Mapzen Terrain Tiles via AWS Open Data](https://registry.opendata.aws/terrain-tiles/) accessed December 22, 2026. United States 3DEP and global GMTED2010 and SRTM elevation data are courtesy of the U.S. Geological Survey. See [data credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The local height field in `assets/huntington.bin` stores integer metre samples cropped and resampled from Terrarium tiles at zooms 11 and 13. [The renderer](src/horizon.js) rotates the view east, exaggerates relief and adds hand-colored shading and haze.

[Three.js r169](vendor/THREE-LICENSE.txt) includes RoundedBoxGeometry with a local import. [Lilita One](assets/lilita-one-LICENSE.txt) and [Nunito](assets/nunito-LICENSE.txt) are included under their SIL Open Font Licenses.
