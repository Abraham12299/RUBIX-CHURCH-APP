# RUBIX CHURCH APP

- `media/` is the Media Team app (computer, Chrome or Edge)
- `personal/` is the Personal app (phone)
- `index.html` is the first page, where people choose Media Team or Personal

Each folder also works alone, if you ever want them in two repositories. If you split them, put the address of the Personal app in Media Team, Settings, so the scan code still opens it.

## Open it
https://abraham12299.github.io/RUBIX-CHURCH-APP/

On a phone, open https://abraham12299.github.io/RUBIX-CHURCH-APP/personal/ in Chrome (Android) or Safari (iPhone) and follow the install card on Home. You can also use "Add to Home Screen", or "Install" in Chrome on the computer. Each app gets its own icon.

## Changing files
Keep the `media`, `personal`, `fonts` and `pictures` folders as they are. If you upload by hand, drag the whole folders in, not the files inside them. Files uploaded without their folders stop the projector window, the scan code and the phone remote.

When an app changes, raise the number in `const C='rubix-media-16'` in `media/sw.js`, or the same line in `personal/sw.js`, so phones fetch the new version.

## Media Team keys
Space sends live. Left and right arrows move. F pauses or resumes following the singing. B is black screen. L is logo. / is search. 1, 2 or 3 picks a verse. Esc dismisses.

## Projector
Connect the projector as an extended display, press "Projector", drag the window to it and click it once.

## Songs
Add each song once in Songs: paste the words, or choose Word (.docx), PowerPoint (.pptx) or text files. A blank line, or a line like Verse 1 or Chorus, starts a new part. Only add lyrics your church has the right to show.

Press Listen. When the app recognises a song it puts it in Preview, and nothing shows until you press Send live. After that the slides follow the singing. Back and Next always work, and the app carries on from where you moved. It hears best with sound from the lead singer's microphone going into the laptop.

## The church screen on phones
In Media Team, press Start sharing under Phones in church, then Show code on screen and Space. Members scan once with their camera, or type the code in Personal, Profile. After that a Live in church card appears on their Home by itself whenever sharing is on. They can leave and join again. Words, pictures and countdowns are shown, with no sound. For a video they see a note. End sharing turns it off on every phone.

Phones only watch. Nothing from a member's notebook is sent. The laptop and phones need internet, because the free PeerJS service introduces them to each other. It is meant for about 30 phones and stops at 80.

## Media Team is the studio
Media Team opens on one studio screen, laid out the way OBS users know. It runs in Chrome or Edge, with nothing to install.

- Scenes, Sources, Audio Mixer, Scene Transitions and Controls are along the bottom. Preview and Program appear in Studio Mode.
- Verses and lyrics, the order of service, and tools such as the timer and phones are on the right.
- Sources: press + for a camera, phone camera, microphone, screen, image, video, text, color, verses, speaker's name or church name. Drag to move, pull a corner to resize, hold Shift to stretch, hold Ctrl to stop snapping. Right-click for more.
- The first camera you add goes into every ready-made camera scene by itself.
- Without Studio Mode, clicking a scene puts it live at once. With Studio Mode, it waits in Preview until you press Transition.
- Keys: 1 to 9 choose a scene, Space sends the next verse or lyric, the arrows move through verses and songs, B is the black screen.
- Program to projector puts the finished picture on the big screen. Otherwise the projector shows slides only.
- Start Recording saves to the laptop every 3 seconds. Recordings lists them, with Save file. A cut-off recording can still be saved.
- Start Streaming needs a WHIP address, for example from Restream. An rtmp server and key do not work in a browser. The address is kept on that laptop only.
- Picture Window is a clean window to share in Zoom, Meet or a browser studio. A web app cannot add a virtual camera.
- Phone cameras: scan the code and press Start. The code is a key, so show it only to your team.

The picture is 1280 by 720 at 30 frames a second.

## Bibles
KJV, BSB, WEB (British Edition), ASV and YLT are included in full and free to use. World English Bible is a trademark of eBible.org.

NIV is owned by its publisher, so the full text is not included. Choose NIV on the Live screen, then type or paste the verses your pastor uses. Each verse is saved on that computer. Until a verse is added, the BSB words show with the BSB name. Biblica allows up to 500 verses without written permission, with conditions: https://www.biblica.com/permissions/

## Test checklist
Do this on the GitHub Pages link, not by double-clicking the files.

Choice page
- [ ] Open the main link on the laptop and on a phone, and open each app
- [ ] Tick "Open my choice straight away next time", then open the link again
- [ ] Go back with the Switch button at the end of Profile, or at the top of Settings

Media Team, in Chrome on the laptop
- [ ] Press the sun or moon at the top right and check both looks
- [ ] Press Listen, allow the microphone, say "John three sixteen", press Space
- [ ] Hide a verse inside normal talk, such as "I told him all things work together for good to them that love God, so do not worry"
- [ ] In "What was said", drag across some words and pick one of the verses
- [ ] Say part of a verse, such as "for God so loved the world"
- [ ] Say "John chapter one verse one to five" and check that the passage comes up together
- [ ] Change between KJV, BSB and WEB while a verse is live
- [ ] Choose NIV, add the words of one verse, then call it again
- [ ] Press Projector and drag the window to the second screen
- [ ] Press Stage display and start the pastor's timer
- [ ] Phone remote: scan the code, then press Next, Back and Black screen
- [ ] Rehearse: send slides and check that the projector does not change
- [ ] Show scan code, press Space, scan it with a phone
- [ ] Add one song, sing it, send it live and watch the slides follow. Press Back and Next while singing
- [ ] Start sharing, scan the code with two or three phones on the church Wi-Fi, and send a verse, a song and a picture
- [ ] Studio: add a camera and a microphone, click each scene, try Studio Mode, and send a verse while the camera is on
- [ ] Studio: record two minutes, press Save file, and play it back
- [ ] Studio: connect a phone camera on the church Wi-Fi and leave it on for 20 minutes
- [ ] Studio: make a private test stream and watch it on another phone for 10 minutes
- [ ] Type a song title in the search box
- [ ] Announcements: paste a testimony and show it

Personal, on an iPhone and an Android phone
- [ ] Profile, How it looks: try Light, Dark and Auto
- [ ] Scan the church code and check the new notebook page
- [ ] Write a page, select words, press Highlight, add a photo
- [ ] Write a prophecy, press "I prayed over this", open Look back
- [ ] Set a PIN in Profile, close the app, open it again
- [ ] Start a journey and listen for the reading voice
- [ ] Record a short sermon and make notes
- [ ] Add giving, download the CSV and a backup

## Good to know
- Phone remote uses the free PeerJS public service to connect the two devices, so both need internet.
- On iPhone, a scan opens Safari. If the app was added to the Home Screen, it keeps separate notes. Paste the code in the notebook instead.
- Twi menu words are a first draft. Change them near the top of personal/app.js (look for TWI).
- Fonts (Archivo, Inter, Spline Sans Mono, Kalam) use the SIL Open Font License. Icons are Google Material Symbols, Apache 2.0.
- qr.js (QR Code Generator by Kazuhiko Arase) and peerjs.js (PeerJS) are free to use under the MIT licence.
