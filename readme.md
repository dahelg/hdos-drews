# `npx hdos-drews`

> Get to know Helge Drews using your command line with Node.js.

## Usage

```sh
npx hdos-drews
```

| Option | Effect |
| --- | --- |
| `--lang <en\|de>` | language of the output, default `en` |
| `--de` | short for `--lang de` |
| `--json` | print the profile as JSON |
| `--no-color` | plain output without colours |
| `-v`, `--version` | print the version |
| `-h`, `--help` | print the help |

Colours are used only on a terminal. `NO_COLOR` switches them off, a pipe gets plain text.

## Content

Everything the CLI prints lives in `data.json`. The texts follow the public self-description on [helgedrews.de/llms.txt](https://www.helgedrews.de/llms.txt). The file holds no e-mail address and no phone number; a test guards that.

The package has no dependencies and needs Node.js 18 or newer.

## Development

```sh
npm test
```
