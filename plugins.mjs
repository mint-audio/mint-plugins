// What the site says about each plugin. Versions, sizes and permissions of Mint's own come from the signed list.
export const plugins = [
  {
    id: "dj", name: "DJ", from: "#1270dc", to: "#08408c", picture: "dj",
    short: "Plays your music for you, with a word before each set.",
    text: "Press play and it picks from what you love. Skip two songs and it changes direction. Or ask for a mood, an artist or an era in your own words.",
    gets: [
      ["Presenters with a taste of their own", "Choose who talks. Administrators can add more. You can also keep it quiet and just let the music run."],
      ["It goes on without a connection", "With songs on your phone, it keeps choosing from those, also behind a locked screen."],
      ["It brings something new", "Now and then it adds a song by an artist you like, as often as you allow."],
    ],
    needs: "Nothing else. With Mix installed, it can start with a ready mix.",
  },
  {
    id: "mix", name: "Mix", from: "#e0558f", to: "#5b3df0", picture: "mix",
    short: "DJ sets made out of your own songs, in time and in tune.",
    text: "One singer over another band, beat on beat. Then step into the studio: move the faders, hold a pad, draw your own beat.",
    gets: [
      ["A set made for you", "Or start from a playlist, an album, your liked songs or a single one."],
      ["A studio to play with", "Voice, music, bass and drums each have a fader, and the record turns under your hand."],
      ["Keep the good ones", "Like a mix to find it again, or save it as a file."],
    ],
    needs: "Karaoke, with Demucs or RoFormer. They take songs apart for it.", before: "karaoke",
  },
  {
    id: "karaoke", name: "Karaoke", from: "#2fa974", to: "#0f5a45", picture: "karaoke",
    short: "Turns the singer of any song down, so that you can sing.",
    text: "Open the lyrics and press Sing. The words get big, the screen stays on, and a slider says how much of the singer is left.",
    gets: [
      ["Basic works on every server", "It lowers what is in the middle of the song. Some songs keep a little voice."],
      ["Demucs takes only the singer out", "It runs on the processor and needs 8 GB of memory."],
      ["RoFormer is the cleanest", "It needs an NVIDIA card with 6 GB. Either way, nothing leaves your server."],
    ],
    needs: "Nothing else for Basic. The two models are downloads of 180 MB and 1.9 GB.",
  },
  {
    id: "free-music", name: "Free music", icon: "free", from: "#27b994", to: "#0b6d73", picture: "web-album", there: true,
    short: "Songs their makers let everybody copy, from two large archives.",
    text: "Music under Creative Commons licenses or in the public domain, from the Internet Archive and the Free Music Archive. No account needed.",
    gets: [
      ["Right there in the search", "Songs, albums and artists stand next to your own files."],
      ["Every song says where it is from", "With its license, and whom to credit."],
      ["Already installed", "A new Mint has it from the start. You can take it out at any time."],
    ],
    needs: "Nothing else.", source: "https://mint-audio.github.io/mint-plugin-free-music/", code: "https://github.com/mint-audio/mint-plugin-free-music",
  },
  {
    id: "showcase", name: "Song Garden", icon: "garden", from: "#2c8a68", to: "#123f33", picture: "garden",
    short: "Songs you play grow into flowers. An example for makers.",
    text: "Every song you finish becomes a plant. Play it again and it grows. It is a toy, and it is there to show everything a plugin can do.",
    gets: [
      ["Pages of its own", "In the browser, on phones and on Windows, in every theme."],
      ["All of its code, explained", "Copy it to start your own plugin."],
      ["No internet, no account, no key", "It makes its pictures and sounds by itself."],
    ],
    needs: "Rust and Node.js 22 to build it, because it comes as code.", code: "https://github.com/mint-audio/mint-plugin-showcase",
  },
];

// The same sentences Mint shows before it installs a plugin (services/source-rs/src/feature.rs).
const says = {
  "shows:app": "Has pages with code of its own, which can play sound. They run sealed off from the rest of Mint.",
  hosts: "Hosts the music: it chooses songs for members and talks between them, on every device. It learns how each song went down.",
  "shows:voice": "Adds a button to the lyrics that turns the singer down.",
  "shows:admin": "Adds a page for administrators.",
  dj: "Plays a set of its own when somebody asks for the DJ.",
  "may:library": "Sees which playlists members have, what they like and what they play. It learns nothing from private sessions.",
  "may:save-playlists": "Can save playlists for members when they ask for it.",
  "may:mixes": "Takes over the mixes that Mint itself kept until now.",
  "may:new-songs": "Can ask for new songs in a member’s name, as if they had pressed the button.",
  "may:dj": "Takes over the settings of the DJ that was a part of Mint, with the keys of its voice and its writer.",
  "may:spotify": "Takes over the Spotify app that was set up in Mint, with its keys.",
  "may:songs": "Can read the files of songs that members play.",
  "may:server": "Sees how much room is left on this server.",
  packs: "Can download large files for itself, such as models. Mint says first how large they are.",
  data: "Keeps its own data on this server.",
};
const quiet = new Set(["shows:actions", "shows:page", "shows:shelf"]);
const title = id => plugins.find(plugin => plugin.id === id)?.name ?? id;

export function sentences(asks) {
  return asks.flatMap(ask => {
    if (quiet.has(ask)) return [];
    if (says[ask]) return [says[ask]];
    const [kind, ...rest] = ask.split(":"), what = rest.join(":");
    if (kind === "needs") return [`Works together with another plugin: ${title(what)}.`];
    if (kind === "uses") return [`Makes use of another plugin if it is there: ${title(what)}.`];
    if (kind === "voices") return [`Browsers can download a voice for it from ${what}. It speaks there and nothing is sent away.`];
    if (kind === "links") return [`Reads links to ${what} that members paste.`];
    if (kind === "signs-in") return [`Members can sign in at ${what} and pick from their own library there.`];
    if (kind === "gives") return [`Does work for other plugins: ${what}.`];
    // A permission nobody described here must never go unsaid.
    throw new Error(`plugins.mjs has no sentence for "${ask}"`);
  });
}
