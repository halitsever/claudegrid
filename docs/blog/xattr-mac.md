---
title: "xattr on Mac: What xattr -cr Removes, and a Safer Command"
titleTemplate: false
description: "Get the xattr command for your file or app, and paste its output to see what each attribute means. With com.apple.quarantine and the errors explained."
date: 2027-01-01
faq:
  - q: "What does xattr do on a Mac?"
    a: "It shows, changes and removes extended attributes. That is extra information macOS and apps attach to a file, such as Finder tags or the address of a download. The content of the file stays the same."
  - q: "What does xattr -cr mean?"
    a: "-c clears all attributes and -r includes everything inside a folder or app. For a download that won't open, xattr -dr com.apple.quarantine removes less and is enough to take away the download mark."
  - q: "Is it safe to remove com.apple.quarantine?"
    a: "Only if you trust the app. macOS uses this mark to check a download before its first start. Without the mark, that check is skipped."
  - q: "Why does com.apple.provenance come back?"
    a: "It never left. macOS protects it, so xattr -c and xattr -d end without an error and the attribute is still there."
  - q: "What does the @ in ls -l mean?"
    a: "The file has extended attributes. ls -l@ lists their names and sizes."
---

# xattr: read and remove file attributes on a Mac

<p class="post-meta">Halit Sever · 1 January 2027</p>

`xattr` shows and removes the extra information that macOS attaches to files. To take the download mark off an app you trust, this is enough:

```sh
xattr -dr com.apple.quarantine "/Applications/My App.app"
```

Choose what you need and put in your own file. You can also drag it from Finder into a Terminal window and copy the path from there.

<Xattr />

## Before you remove the download mark

An app you downloaded carries `com.apple.quarantine`. Because of it, macOS checks the app before the first start. If the app is not signed or not known to Apple, a warning appears and it doesn't open.

Apple has a way around the warning that needs no Terminal. Try to open the app, then go to **System Settings**, **Privacy & Security**, scroll down and click **Open Anyway**. Apple describes it in [Safely open apps on your Mac](https://support.apple.com/en-us/102445). Use it first, because it makes an exception for this one app and leaves the rest as it is.

If a website tells you to paste an `xattr` command for an app you don't know, stop there. The warning may be right.

## xattr -cr removes more than you need

Many guides say `xattr -cr`. It works, but it clears everything:

| Command | What goes |
| --- | --- |
| `xattr -dr com.apple.quarantine` | Only the download mark |
| `xattr -cr` | Also Finder tags and the download address |

On a single app, you may not miss anything. On a folder with your own documents, all the coloured tags in it are gone.

## What does this attribute mean?

Run `xattr -l` on the file and paste the result here. Nothing is sent anywhere.

<XattrRead />

## com.apple.provenance can't be removed

This one confuses people, because `xattr` says nothing. I tried both ways on macOS 26.7:

```console
$ xattr -d com.apple.provenance a.txt
$ xattr a.txt
com.apple.provenance
```

No error, and the attribute is still there. macOS uses it to remember which app last wrote the file. It doesn't seem to block anything, so if an app doesn't open, look elsewhere. Howard Oakley has collected [what is known about it](https://eclecticlight.co/2025/12/05/quarantine-macl-and-provenance-what-are-they-up-to/) and about `com.apple.macl`, which is protected in the same way.

## Error messages

| Message | Reason |
| --- | --- |
| `No such xattr: com.apple.quarantine` | The mark isn't there, so nothing is left to remove |
| `No such file: My` | The path has a space. Put it in quotes |
| `[Errno 13] Permission denied` | You may not write to this file |
| `[Errno 1] Operation not permitted` | macOS protects it, for example in `/usr/bin` |

With `-r`, a missing attribute is not an error. `xattr -dr` is silent in both cases, so check with `xattr -lr` afterwards.

An app is a folder. `xattr -l "My App.app"` only looks at the folder itself, and a mark on a file inside doesn't show up. Add `-r` to see those.

## See where a file came from

Browsers can save the address of a download in `kMDItemWhereFroms`. Printed directly, it is hard to read. This turns it into a list:

```sh
xattr -px com.apple.metadata:kMDItemWhereFroms file.dmg | xxd -r -p | plutil -p -
```

Look at it before you send such a file to someone. The address can contain the name of a customer or a private link.

## Do the attributes survive a copy?

I gave a file an attribute of my own and copied it:

| How | Attribute |
| --- | --- |
| `cp` | Stays |
| `cp -X` | Gone |
| `cat a > b` | Gone |
| `zip` | Gone |
| `ditto -c -k --sequesterRsrc` | Stays, in a `__MACOSX` folder |

That is where the `__MACOSX` folder comes from that Windows users see in your zip files.

Source: `man xattr` and my own tests on macOS 26.7 on 1 January 2027.

## FAQ

<Faq />

## Related

- [caffeinate](/blog/caffeinate-mac): keep a Mac awake for a command
- [Ghostty vs iTerm2](/blog/ghostty-vs-iterm2)
- [tmux cheat sheet](/blog/tmux-cheat-sheet)
