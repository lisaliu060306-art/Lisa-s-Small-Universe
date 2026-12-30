/* Lisa's Universe — Spotify Player
   Song: "her" by JVKE
*/

(function () {
  const TRACK_URL =
    "https://open.spotify.com/embed/track/2Kc8MeW8prVwHEREYM3wCG?utm_source=generator&theme=0";

  // A small button. The player opens (and loads) only when someone wants it.
  function addSpotifyPlayer() {
    if (document.getElementById("lisa-spotify-player")) return;

    const player = document.createElement("div");
    player.id = "lisa-spotify-player";

    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = '<span aria-hidden="true">♫</span> <span class="song">her, JVKE</span>';
    button.setAttribute("aria-label", "Play her by JVKE");

    const frame = document.createElement("div");
    frame.hidden = true;

    button.addEventListener("click", () => {
      const open = frame.hidden;
      if (open && !frame.firstChild) {
        const iframe = document.createElement("iframe");
        iframe.src = TRACK_URL;
        iframe.title = "Play her by JVKE on Spotify";
        iframe.width = "100%";
        iframe.height = "152";
        iframe.style.border = "0";
        iframe.allow =
          "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        frame.appendChild(iframe);
      }
      frame.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
    });

    player.append(frame, button);
    (document.querySelector(".acts") || document.body).appendChild(player);

    const style = document.createElement("style");
    style.textContent = `
      #lisa-spotify-player { position: relative; }
      #lisa-spotify-player div {
        position: absolute; right: 0; top: 50px;
        width: min(352px, calc(100vw - 40px)); height: 152px;
        border-radius: 14px; overflow: hidden; background: #111;
      }
    `;
    document.head.appendChild(style);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      addSpotifyPlayer
    );
  } else {
    addSpotifyPlayer();
  }
})();
