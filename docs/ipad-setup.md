# Using the app on an iPad

The server runs on a computer that stays on: a Mac, a Windows PC or a Linux machine. The iPad opens the app in Safari. Everything is stored on the server. The iPad keeps copies of the papers you open, and any handwriting that has not reached the server yet.

## Why HTTPS matters

Safari runs the app's offline part, its service worker, only over HTTPS. Over HTTPS:

- the app opens without a connection, and papers you opened before can be written on;
- you can add the app to the Home Screen as a full-screen app;
- the sign-in cookie can be marked Secure.

Over plain HTTP on your home network, for example `http://192.168.1.20:3000`, the app works while the iPad is connected. If the connection drops while a paper is open, your writing is still saved on the iPad and sent later. But the app cannot be opened at all without a connection.

## Option A: Tailscale (recommended)

Tailscale joins your devices into a private network and gives the computer an HTTPS address that only your devices can reach. Nothing is exposed to the internet.

1. Install Tailscale on the computer that runs the server, and on the iPad from the App Store. Sign in to the same Tailscale account on both.
2. In the Tailscale admin console, open the DNS settings. Make sure MagicDNS is on, and enable HTTPS certificates.
3. In the app's `.env`, set:

   ```
   HOST=127.0.0.1
   SECURE_COOKIES=true
   ```

   Then restart the server. The app now accepts connections only from the computer itself, which is where Tailscale forwards them from.
4. On the computer, run:

   ```sh
   tailscale serve --bg 3000
   ```

   This forwards your tailnet address, `https://<computer-name>.<tailnet-name>.ts.net`, to the app on port 3000, and keeps running in the background. `tailscale serve status` shows the address. If your version of Tailscale does not accept this command, follow [Tailscale's Serve documentation](https://tailscale.com/docs/features/tailscale-serve) and its [command reference](https://tailscale.com/docs/reference/tailscale-cli/serve).
5. On the iPad, with Tailscale connected, open that address in Safari.

## Option B: your own domain with Caddy

Use this if you have a domain name and can forward ports 80 and 443 from your router to the computer. [Caddy](https://caddyserver.com/docs/automatic-https) gets and renews the certificate itself. A Caddyfile for the app:

```
study.example.com {
	reverse_proxy 127.0.0.1:3000
}
```

Set `HOST=127.0.0.1` and `SECURE_COOKIES=true` in `.env`, and restart the server.

This puts the sign-in page on the public internet. After eight wrong passwords for the same username from the same address, the app refuses sign-in for ten minutes. That slows guessing but does not stop it, so use a long password you use nowhere else. Option A avoids the exposure.

## Add the app to the Home Screen

In Safari, tap Share, then Add to Home Screen. The app then opens full screen, without Safari's address bar.

Then open Settings in the app and look at This device. If it does not say that the browser has agreed to keep the app's data, tap "Ask the browser to keep data".

## Working without a connection

- Papers and notebooks you have opened on this iPad open without a connection, and you can write on them. The iPad keeps up to 400 MB of PDFs and drops the ones used least recently when it needs room.
- Every stroke is saved on the iPad first. The status in the top bar shows Saved, Saving, Offline, Waiting to synchronise or Failed to save. Saved means the server has everything.
- When the connection returns, waiting changes are sent automatically. Settings, under This device, shows how many changes are waiting and has a "Send now" button.
- The tutor, marking, uploads, AI features and most pages other than the writing workspace need the server.

Safari can clear a website's stored data, for example when the iPad is short of space or the site has not been used for a while. Anything already on the server is safe. Only handwriting that has not been sent would be lost. Before you put the iPad away after writing offline, connect it and check that the status says Saved.

## Signing in

- The app has one account. A sign-in lasts 60 days on each device.
- After eight wrong passwords for the same username from the same address, sign-in is refused for ten minutes.
- Without a connection, the app opens for the last account that signed in on this iPad.
- If you sign out without a connection, the iPad signs out at once. The server ends the session the next time the iPad reaches it, before anything else is sent.

## Writing with Apple Pencil

- The Pencil writes. Pressing harder gives a thicker line.
- Fingers scroll, and two fingers pinch to zoom. To write with a finger, tap the hand button in the workspace toolbar. Two fingers then scroll. The iPad remembers this choice.
- Palm rejection is on by default, in Settings under Handwriting. When fingers are set to write, it ignores touches while the Pencil is writing and for a moment afterwards.
- Tools: pen (P), highlighter (H), eraser (E), which removes whole strokes, and area clear (R), which removes everything inside a box you drag. The letters are keyboard shortcuts.
- Focus mode hides the navigation for more writing space.

The pen was tested with simulated pen input in Chromium, not with a real Apple Pencil. Before you rely on it in a timed paper, write a page in a notebook and check the feel, the pressure, and what happens when your hand rests on the screen.
