# Mint's site and plugins

The site of [Mint](https://github.com/mint-audio/mint), and the place servers get Mint's own plugins from: **https://mint-audio.github.io/mint-plugins/**

On a server:

```sh
mint source add https://mint-audio.github.io/mint-plugins/
mint plugins install dj
```

## Change the site

It needs only Node.js 22:

```sh
node build.mjs SIGNED    # SIGNED is the folder that `mint source build` filled
```

`plugins.mjs` has what the site says about each plugin, `build.mjs` the pages and `site.css` the looks. Versions, sizes and permissions come from the signed list. The build stops if a package isn't the one that was signed, or if a permission has no sentence.

`developers/` opens with a password. What it shows is in `developers.json`, locked by `gate.mjs`; without that file the page isn't built.

The site is under the [MIT license](LICENSE), the font Figtree under the [SIL Open Font License](fonts/OFL.txt). The pictures show music by [these artists](credits.json).
