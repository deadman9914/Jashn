# Jashn: event vendors, digital invitations and RSVPs

A marketplace where people planning an event find vendors (venues, photographers, planners, organizers, decorators and more), plus an
**invitation studio** where they design a digital invitation, send it to guests as a personal link, and get a live **RSVP report**.

It is built the same way as Flatmate Finder: a React and Vite app, **Supabase** for the database, login and photos, **Netlify** for hosting
through **GitHub**. (Flatmate Finder never used JSP, so neither does this.) It runs on free plans while you test.

## What you can do

**People planning an event**
- Browse vendors by category, city, budget and rating. Save favourites. Ask for a quote, chat with the vendor, and review them after they confirm your booking.
- Create events. Pick one of **12 animated designs**, change colours, fonts, words and photo, and see the card live. Turn the animation on or off, and replay it.
- Build a guest list (type guests in, paste from a spreadsheet, or upload a CSV). Send each guest a personal link through WhatsApp, or copy it. Or share one link in a group chat.
- Guests open the link (no login). An **envelope** appears first; they tap it, the flap opens and the card rises out with its animation. Then they reply: coming, maybe or can't come, how many people, meal choice and a note. They can change their reply until the deadline.
- The **RSVP report** shows people coming, who has not replied or opened, meals, groups, notes and replies by day. Download it as CSV, print it, or send WhatsApp reminders.

**Vendors**
- List one or more businesses with photos, packages, prices and tags. Phone and email are shared only with customers who send an enquiry.
- Receive enquiries, reply, send a quote, mark a booking as confirmed, and collect reviews.

**Admins** can hide or feature vendors and remove reviews.

## Set it up (about 30 minutes)

### 1. Supabase
1. Create a free project at supabase.com. Save the database password somewhere safe.
2. **SQL Editor, New query:** paste all of `db/schema.sql` and press Run. It creates the tables, the security rules, the functions and the photo bucket.
3. **Project Settings, API:** copy the **Project URL** and the **anon public (publishable)** key. Never use the secret or service_role key in this app.
4. **Authentication:** for quick testing you can turn off "Confirm email" so people can log in straight after signing up. Before you launch, turn it back on and set up email sending (Brevo SMTP works well), otherwise confirmation and password-reset emails will not reach people.
5. **Authentication, URL Configuration:** set the Site URL to your Netlify address (after step 3 below) and add it under Redirect URLs. Password reset links need this.
6. Make yourself an admin (optional): create your account in the app, then run in the SQL Editor:

       insert into admins (user_id) select id from auth.users where email = 'you@example.com';

7. Want sample vendors to browse? Create your account, then open `db/demo-data.sql`, put your email in it and run it.

### 2. Run it on your computer (optional)
Install Node.js, then in this folder:

    copy .env.example to .env and paste your URL and anon key
    npm install
    npm run dev

### 3. GitHub and Netlify
1. Create a GitHub repository and upload everything in this folder (not `node_modules`, which is never uploaded). Check that `src`, `db`, `public` and `netlify` appear in the repository.
2. In Netlify choose **Add new project, Import an existing project, GitHub** and pick the repository. `netlify.toml` already sets the build command (`npm run build`) and the publish folder (`dist`).
3. Before the first deploy, add two **environment variables**: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the two values from Supabase). Deploy.
4. Open your Netlify address, create an account, and try the flow below.

### 4. Try the whole flow
1. Create two accounts (use a private window for the second). Let one list a business under **Business**, and publish it.
2. With the other, find it under **Discover**, tap **Request a quote**, then reply from the vendor account and mark it as booked.
3. Create an event under **Events**, design the invitation, add a guest with your own phone number, tap **Publish invitations** on the Send tab, and send yourself the WhatsApp link.
4. Open the link on your phone, reply, and watch the **RSVPs** tab update.

## Languages, music, gallery and programme
- **English, Hindi and Telugu.** In the studio, choose the invitation language. The greeting, sign-off, "onwards", dress code, dates, the envelope, the RSVP form, its error messages and the thank-you all appear in that language. Guests can also switch language themselves at the top of the page. Your own words (names, message, venue) are shown exactly as you type them, so you can write them in Hindi or Telugu. **Have a native speaker read the Hindi and Telugu wording once** before you rely on it. It lives in `src/lib/i18n.js`.
- **Music.** Pick one of four built-in tunes (Soft bells, Celebration, Romantic, Dance beat), which are made inside the browser so there is nothing to download or license, or upload your own MP3, M4A, OGG or WAV file (up to 4 MB). It starts when the guest taps the envelope (or the music button), loops, and can always be paused. Only upload music you have the right to share.
- **Photo gallery.** Up to 6 more photos under the invitation, with a full-screen view.
- **Programme.** For weddings with several functions (Haldi, Mehendi, Sangeet, the wedding, the reception): add each with its date, time and place. Guests see the list in order, each with an add-to-calendar button.
- **Countdown.** The guest page shows "10 days to go", and "Today is the day!" on the day.
- **More kinds of event.** Haldi, Mehendi, Sangeet, Reception and Housewarming, each starting with a fitting design (Haldi starts in yellow).
- Pictures and music in an invitation load only from your own project's storage, so an invitation cannot make a guest's phone fetch something from another website.

**If you set Jashn up before this update**, run `db/update_2_languages_music.sql` once in the Supabase SQL Editor. Without it, the new kinds of event and music uploads are refused. New projects do not need it.

## The animated designs
Royal Gold (glowing border, turning mandala), Blush Florals (blooming flowers, falling petals), Sangeet Nights (swinging bunting, marigold garlands), Rose Gold Hearts
(rising hearts, glitter, flowing ribbons), Sage Garden (growing vines, fireflies), Modern Minimal, Confetti Party, Balloon Bash (balloons float up), Little Star (rocking moon,
twinkling stars), Festival of Lights (string lights, swinging lanterns, flickering diyas), Neon Party (glowing frame, disco ball, dancing bars) and Midnight Gala (fireworks, spotlights, shimmering title).

- The animation is drawn with plain CSS and SVG, so it needs no video files and no extra downloads. The words appear one line at a time.
- In the studio, section 4 turns the animation on or off, chooses whether guests see the envelope first, and lets you replay or preview it. The choice is saved with the invitation.
- People whose phone or computer is set to "reduce motion" automatically see a still card with no envelope.
- Invitations you saved before this update keep working: they simply start animating and show the envelope.
- Animated invitations are lively on a normal phone. On a very old phone you can switch the animation off for that invitation.
- An animation cannot be saved as a video or GIF. Guests view it on the invitation page.

## How invitation links work
A link looks like `https://your-site/?i=<code>`. It is simply your home page with the code after it, so it works on any Netlify site with no setting, rule or function.
The code is long and random, so it cannot be guessed. Guests do not need an account. Invitations work only after you press **Publish invitations**, and stop accepting replies when you close RSVPs or the deadline passes.

Older links in the form `https://your-site/i/<code>` still work too: `public/_redirects` and `public/404.html` both send them to the right place. If an `/i/` link ever shows "Page not found", change `/i/` to `/?i=` in the address, and check that the `public` folder reached your GitHub repository.

**If a guest sees the login page** the link had no code in it. **If they see "Invitation not found"** the event is not published yet (Send tab, Publish invitations), or the code is wrong.

*Optional:* `netlify/functions/invite.mjs` can make a link with a personal preview (title, date and place) in WhatsApp: share `https://your-site/p/<code>` instead. Ordinary links show a general "You are invited" preview.

## What is not included
- Invitations are links (WhatsApp, copy, email app). Jashn does not send WhatsApp messages, SMS or emails by itself.
- No online payments or booking calendar. Vendors confirm bookings by marking an enquiry as booked.
- No download of the invitation as an image. People can share the link, and print or save the page as a PDF from their browser.
- Fonts for the invitations are loaded from Google Fonts, so the cards look best online.

## What was tested
- Every screen was run in a browser against a pretend database that follows the same rules, in four roles: customer, vendor, guest (no login) and admin: 81 checks covering sign up, search and filters, enquiries and chat, reviews, the vendor editor with photo upload, the studio, guest lists, sending, guest replies (including limits and changes), group link replies, the report, CSV download, closing RSVPs, admin and account deletion.
- After the animated designs were added: 19 checks confirm every one of the 12 designs really moves (and stays still when switched off, in the gallery thumbnails, and for people who reduce motion), and 21 checks cover the envelope (tap, keyboard, skipping it, returning guests, reduced motion, old invitations) and the studio animation controls. The earlier 81-check run was done before this update, so run the flow below once on your own copy.
- The guest-list reader, the helpers and the link-preview function have their own tests (15 checks).
- For languages, music, gallery, programme and countdown: 38 checks, including a full guest reply in Hindi, switching to Telugu and back, the music starting from the envelope tap, all four tunes producing notes, unsafe pictures and music being ignored, and the studio saving everything. **I could not listen to the music**, so judge how the four built-in tunes sound yourself.
- **Not tested here:** `db/schema.sql` on a real Postgres (none was available, so it was checked by reading), real Supabase logins and emails, real WhatsApp, and installing on a real phone. Run the flow above once before you share it.

## Folder map

    db/schema.sql        the whole back end: tables, security rules and functions
    db/demo-data.sql     optional sample vendors
    netlify/functions/   the link-preview function
    public/              install-as-app files, privacy and terms pages
    src/                 the app (components, lib, styles)
    netlify.toml         build settings for Netlify
