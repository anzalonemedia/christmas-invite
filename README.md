# Christmas invite builder

A small add-on for celebration.church/christmas. People pick a campus and a service time, then:

- **Text an invite**: opens their Messages app with the invite already written. It includes the time, the campus address and a link to celebration.church/christmas.
- **Make an invite image**: builds a photo invite with the time and address, which they can share or save to their photos.

It is plain HTML, CSS and JavaScript, with no build step and no libraries.

Live demo: https://www.churchcreative.dev/mockchristmasinvitetest

## Files

| File | What it is |
| --- | --- |
| `settings.js` | Service times, campuses, addresses, links and photos. **The only file you should need to edit.** |
| `invite.js` | Builds the invite tool inside `<div id="christmas-invite">` |
| `invite.css` | Styles. Everything is scoped to `#christmas-invite` or prefixed `ci-` |
| `directions.html` | The page the Directions link opens. It shows the address with Apple Maps, Google Maps and Waze buttons |
| `img/` | Photos for the invite image, plus the C mark drawn on it |
| `index.html` | Demo page showing how it all fits together |

## Adding it to the site

1. Upload the whole folder somewhere on celebration.church, for example `/christmas/invite/`. Keep the files together, because they find each other by folder. The images must be on the same domain as the page, or the invite image can't be saved.
2. On the Christmas page, add:

```html
<link rel="stylesheet" href="/christmas/invite/invite.css">

<div id="christmas-invite"></div>

<script src="/christmas/invite/settings.js"></script>
<script src="/christmas/invite/invite.js"></script>
```

3. Optional: any button or link pointing to `#christmas-invite` jumps down to the builder. Give it `class="ci-btn"` to match.

Fonts aren't included, because Gelica and Circular are licensed. The kit uses the fonts the site already loads, by the names `Gelica` and `Circular`. If the site names them differently, change the names in `invite.css`, and in the `SERIF` and `SANS` lines in `invite.js` (the invite image draws its text with them). `directions.html` is its own page, so it needs the same font loading as the rest of the site.

## The text message

Text links can't be hidden behind words, so the address and both links appear as they are:

```
Hey! I'm going to the Christmas candlelight service at Celebration Georgetown on Christmas Eve, Dec 24 at 3 PM and I'd love for you to come with me. Want to go together?

601 Westinghouse Rd, Georgetown, TX 78626

https://www.celebration.church/christmas
```

Phones usually make the address tappable on their own, opening it in the phone's maps app. The Directions link on the page itself (under the chosen service) opens `directions.html`, where the person picks Apple Maps, Google Maps or Waze.

## Changing things

- **Times or campuses**: edit `campuses` in `settings.js`. The keys `'23'` and `'24'` are the days, named in `days`.
- **Link at the end of the text**: `christmasUrl` in `settings.js`.
- **Photos for the invite image**: add a JPG to `img/` and add its name (without `.jpg`) to `photos` in `settings.js`.
- **Colors**: the `--ci-` variables at the top of `invite.css`.

## Notes

- "Text an invite" uses an `sms:` link, which works on iPhone and Android. On a computer it does nothing useful, so the image tools and the copy-link button are there too.
- "Share image" and "Save to photos" open the phone's share sheet. On a computer they download the image.
- All animation stops for people who have reduce motion turned on.
