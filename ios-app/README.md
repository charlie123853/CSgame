# CSGame for iPhone and iPad

A native iOS app for CSGame. It's built with [Capacitor](https://capacitorjs.com) and opens
**https://csgame.co.uk** full screen, with its own icon and launch screen. The games, lessons and
accounts are the website's own, so the app is always up to date and needs no separate release when
the site changes.

The app adds to the website:

- **Haptics.** A light tap for a right answer and a buzz for a wrong one. It follows the site's
  sound switch. `public/js/pwa.js` sets `Arcade.haptic`, and `common.js` calls it.
- **Status bar.** Its text follows the site's light or dark theme.
- **Works offline.** The site's service worker (`public/sw.js`) runs inside the app as well as in
  browsers. This needs `WKAppBoundDomains` and `limitsNavigationsToAppBoundDomains` (see below). The
  games, exam practice and the spec map open with no connection. Progress made offline syncs to the
  student's account when they're back online.
- **Offline screen.** `www/offline.html` is shown if the very first launch has no connection.
- **Launch screen.** The CSGame logo, in light and dark.
- **Edge to edge.** The site keeps clear of the notch and the home bar (the safe-area rules in
  `public/css/glass.css`). Links to other sites open in Safari.

The site can tell when it's running in the app in two ways: `html.is-app` (set by `pwa.js`), and
`CSGameApp` at the end of the user agent. The "Get the app" links are hidden in the app.

## What you need

- A **Mac** with **Xcode 16** or later, from the Mac App Store. iOS apps can only be built on a Mac.
- **Node.js 22** or later.
- To put it on the App Store, or on your own iPhone for more than a week, an
  [Apple Developer Program](https://developer.apple.com/programs/) membership ($99 a year).
  Without one, Xcode can still run it in the Simulator, and on your own phone with a free
  Apple ID.

## Build and run

```sh
cd ios-app
npm install          # Capacitor and its plugins
npx cap sync ios     # copies www/ and capacitor.config.json into the Xcode project
npx cap open ios     # opens ios/App/App.xcodeproj in Xcode
```

In Xcode:

1. Choose the **App** target. Under **Signing & Capabilities**, choose your **Team**. If
   `uk.co.csgame.app` is already taken, change the **Bundle Identifier** to one you own.
2. Pick a simulator or your iPhone at the top of the window, then press **Run** (⌘R).

Run `npx cap sync ios` again whenever you change `capacitor.config.json`, `www/` or the plugins in
`package.json`. A change to the website itself only needs a deploy.

## Putting it on the App Store

1. In [App Store Connect](https://appstoreconnect.apple.com), create the app with the same bundle
   identifier.
2. In Xcode, set the **Version** (for example 1.0) and **Build** (1, 2, 3 …) on the **General** tab.
   Then choose **Product › Archive**, and **Distribute App › App Store Connect** in the Organizer.
3. In App Store Connect, add screenshots, a description, the privacy details (accounts and progress
   are stored on the CSGame server) and a support link. Then submit it for review. You'll also need
   a privacy policy page on the site.
4. Once it's live, put its App Store address in the server's `.env` file as
   `IOS_APP_URL=https://apps.apple.com/…` and restart the server. The `/app` page then links to it.

**Before submitting:** Apple's review guideline 4.2 ("Minimum Functionality") can reject apps that
are only a website in a frame. The haptics, offline play and offline screen help. Reviewers also
look for an experience that feels like an app, so test it carefully on a real iPhone first. The
installable web app (csgame.co.uk/app) works on iPhones and iPads without the App Store.

## How it's put together

| File | What it does |
| --- | --- |
| `capacitor.config.json` | The app's id and name, the site it opens (`server.url`), the offline screen (`server.errorPath`), the user agent, and the splash screen and status bar settings. |
| `www/offline.html` | The offline screen. It's self-contained and opens CSGame by itself when the phone is back online. |
| `www/index.html` | Only used if `server.url` is removed. It sends the app to csgame.co.uk. |
| `ios/App/App/Info.plist` | `WKAppBoundDomains` (csgame.co.uk and localhost, which lets the service worker run) and `ITSAppUsesNonExemptEncryption` (the app only uses HTTPS, so there are no export questions). |
| `ios/App/App/Assets.xcassets` | The app icon (1024 × 1024, no transparency) and the launch screen (light and dark). |
| `ios/App/CapApp-SPM/Package.swift` | The Swift packages for Capacitor and its plugins. `npx cap sync` manages it, so don't edit it by hand. |

The artwork comes from `public/img/app-icon.svg`. To use a different domain, change `server.url`
and the first `WKAppBoundDomains` entry together. If you turn the app-bound domains off
(`limitsNavigationsToAppBoundDomains: false`, and remove `WKAppBoundDomains`), the app still works,
but offline you only get the offline screen.
