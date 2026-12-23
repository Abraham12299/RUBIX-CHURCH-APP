# RUBIX CHURCH APP

- `media/` is the Media Team app (computer, Chrome or Edge)
- `personal/` is the Personal app (phone)
- `index.html` lets people choose

## Put it online with GitHub Pages
1. Create a repository and upload everything in this folder, keeping the folders as they are.
2. Go to Settings, then Pages. Choose the `main` branch and press Save.
3. Open the link GitHub gives you. On a phone, use "Add to Home screen" to install it.

When you upload a new version, change the number in `const C='rubix-media-3'` in `media/sw.js`, and the same in `personal/sw.js`.

## Media Team keys
Space sends live. Left and right arrows move. B is black screen. L is logo. / is search. 1, 2 or 3 picks a verse. Esc dismisses.

## Projector
Connect the projector as an extended display, press "Open projector", drag the window to it and click it once.

## Bibles
KJV and BSB are included and free to use. Other versions need permission from their publisher. Add them in Settings.

## Test checklist
Do this on the GitHub Pages link, not by double-clicking the files.

Media Team, in Chrome on the laptop
- [ ] Press Listen, allow the microphone, say "John three sixteen", press Space
- [ ] Say part of a verse, such as "for God so loved the world"
- [ ] Open projector and drag the window to the second screen
- [ ] Open stage display and start the pastor's timer
- [ ] Phone remote: scan the code, then press Next, Back and Black screen
- [ ] Rehearse: send slides and check that the projector does not change
- [ ] Show scan code, press Space, scan it with a phone
- [ ] Announcements: paste a testimony and show it

Personal, on an iPhone and an Android phone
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
- qr.js (QR Code Generator by Kazuhiko Arase) and peerjs.js (PeerJS) are free to use under the MIT licence.
