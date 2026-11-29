# Boards

Source files of the approved canvas boards (Design canvas format `.dc.html`). Live canvas: https://claude.ai/artifact/XvEbuzFFmt3NZKaRMtrzyW (private until the owner shares it).

- Read these for exact markup, CSS values and interaction logic. They are **reference, not production code**: they run inside the canvas runtime (`support.js`, `DCLogic`), and image `src` values point at canvas uploads (`/_blob/<id>`), which map to the assets in `../assets.md`:
  - `f2e522…` hero still (BZ95916) · `cf3231…` hero loop · `1ec347…` svc-band · `5678ad…` svc-dance · `9c2c03…` svc-models · `6699d4…` svc-sound · `05c6cd…` dragon (BZ9_2632) · `170805…` feather (BZ94424) · `724a27…` clip01 poster · `f02527…` clip05 poster · `65d583…` WeChat QR · `ab3c81…` logo
- `Home.dc.html`: the approved Home page; responsive (1440 and 390 boards use the same file). Contains the motion study (study panel bottom-left is not part of the design).
- `Home-Phone.dc.html`: imports `Home` at 390 px.
- `A-Foundation.dc.html`: the foundation sheet. `tokens.css` is the source of truth if they differ.
- `A-Services-Motion.dc.html`: the services motion options study (option 3 chosen).
- `Main.dc.html`: direction A concept board (superseded by Home where they differ).
- PNG exports: not produced (no renderer in this session).
