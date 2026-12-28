# conv2pdf-mcp

[![conv2pdf/mcp MCP server](https://glama.ai/mcp/servers/conv2pdf/mcp/badges/score.svg)](https://glama.ai/mcp/servers/conv2pdf/mcp)

Official [Model Context Protocol](https://modelcontextprotocol.io) server of the [Conv2pdf API](https://conv2pdf.com/en/api/). Your AI assistant converts Word, Excel, PowerPoint, Pages, Numbers, images, e-books, PostScript, XPS, Markdown and HTML files to PDF, as well as web pages from their address, converts PDFs to Word or to images, and merges, splits, compresses, protects, rotates or numbers the PDFs that are on your computer. Processing runs on OVHcloud servers in France: no transfer outside the EU, no US service in the chain.

[Installation](#installation) · [Tools](#tools) · [How it behaves](#how-it-behaves) · [Development](#development)

## Installation

1. Create an account on [conv2pdf.com](https://conv2pdf.com/en/api/). The free trial includes 100 conversions, valid for 12 months; after that, you buy [packs](https://conv2pdf.com/en/api/pricing/) when you need them, with no subscription.
2. Create an API key, which starts with `cpdf_live_`, in the **Developer** tab of your dashboard. Conv2pdf shows it only once, at creation.
3. Add the server to your MCP client, with the key in the `CONV2PDF_API_KEY` environment variable. It needs [Node.js](https://nodejs.org) 22 or later.

In Claude Code:

```bash
claude mcp add --env CONV2PDF_API_KEY=cpdf_live_... --transport stdio conv2pdf -- npx -y conv2pdf-mcp
```

On Windows, put `cmd /c` before `npx`.

In Claude Desktop, Cursor and the other clients configured with a JSON file:

```json
{
  "mcpServers": {
    "conv2pdf": {
      "command": "npx",
      "args": ["-y", "conv2pdf-mcp"],
      "env": { "CONV2PDF_API_KEY": "cpdf_live_..." }
    }
  }
}
```

Or, in Claude Code, install the plugin: the same server, with a skill that tells the assistant which tool to call, in which order, and what a call costs.

```
/plugin marketplace add conv2pdf/mcp
/plugin install conv2pdf@conv2pdf
```

Claude Code asks for the API key when the plugin is enabled, and keeps it in the credential store of the system, not in a settings file. To set it later, run `/plugin configure conv2pdf@conv2pdf`, or open `/plugin`, **Installed** tab, conv2pdf, **Configure options**. If you had added the server by hand, remove it with `claude mcp remove conv2pdf`: the plugin starts its own, at a fixed version, and Claude Code would run both.

For another agent that loads `SKILL.md` skills, add the server as above and take the skill alone: [`plugin/skills/conv2pdf/SKILL.md`](plugin/skills/conv2pdf/SKILL.md) in this repository, also listed on [Agensi](https://www.agensi.io/skills/conv2pdf-convert-and-edit-pdfs-from-your-agent).

Then ask for what you need: "convert report.docx to PDF", "merge these three PDFs", "compress scan.pdf and protect it with a password".

## Tools

| Tool | What it does |
|---|---|
| `convert_to_pdf` | Word, Excel, PowerPoint, OpenDocument, Apple Pages and Numbers, RTF, TXT, CSV, PNG, JPG, WebP, GIF, TIFF, HEIC, EPUB, PostScript (PS, EPS), XPS (XPS, OXPS), Markdown (MD) or HTML file to PDF, chosen from the extension |
| `convert_url_to_pdf` | Public web page to PDF, from its address, printed as a browser would |
| `convert_heic_to_jpg` | iPhone HEIC or HEIF photo to JPG |
| `convert_pdf_to_word` | PDF with real text to an editable DOCX document |
| `convert_pdf_to_images` | One PNG or JPG per page, in a ZIP file |
| `merge_pdfs` | Combine several PDFs into one, in the order given |
| `extract_pdf_pages` | Copy the pages you list, such as `1-5,7,10-12`, into a new PDF, in the order written |
| `split_pdf` | One PDF per page, in a ZIP file |
| `rotate_pdf` | Turn every page by 90, 180 or 270 degrees |
| `add_page_numbers` | Number the pages, as "3 / 12" or "3", bottom center, left or right |
| `add_watermark` | Stamp a text of up to 50 characters on every page |
| `compress_pdf` | Reduce the size, keeping images at 72, 150 or 300 DPI |
| `protect_pdf` | Set a password, and optionally forbid printing or copying |
| `unlock_pdf` | Remove a password you know, or the printing and copying restrictions |
| `get_quota` | Balance, usage and expiry date of the API key |

Each tool declares the fields of its answer in its `outputSchema`, for a client that writes code or checks what it receives.

## How it behaves

- **Files stay on your computer, except for the conversion.** A tool takes the path of a file, sends the file to Conv2pdf and writes the result on your disk. Conv2pdf checks the content of the file, not only its name.
- **Nothing is overwritten.** The result goes next to the input file: `report.docx` gives `report.pdf`, and a PDF tool adds a suffix, such as `report-compressed.pdf`. When that name is taken, the server writes `report (2).pdf`. The assistant can choose the place with `output_path`; if a file is already there, the tool refuses before converting anything. A web page has no input file to write next to, so `convert_url_to_pdf` always takes an `output_path`.
- **Deleted from the server.** Once the result is on your disk, the server deletes the job from Conv2pdf. Should that fail, Conv2pdf deletes the files after one hour.
- **Quota.** Each conversion counts as one against the balance of your API key, including one that Conv2pdf refuses after reading the file, such as an unreadable or scanned PDF, or one with too many pages. A file refused on arrival (wrong type, too large, password missing), a refused setting (a page range that does not exist, a password that is too short) and a failure on the side of Conv2pdf count for nothing, and `get_quota` is free. Files can weigh up to 10 MB during the free trial and 200 MB from the first pack.
- **Rate limit.** The API accepts 20 conversions per minute per API key. When it asks to slow down, or when its queue is full, the server waits for the delay the API gives and tries again, twice at most and only for delays of 30 seconds or less; otherwise the assistant gets the delay to wait.
- **Protected PDFs.** The tools that read a PDF, except `merge_pdfs`, open one that asks for a password when the assistant passes it as `password`. The result has no password. For a merge, unlock the protected PDFs first.
- **Pages and Numbers.** A Pages document keeps its `.pages` extension and a Numbers spreadsheet its `.numbers` extension: only the name tells them apart. A Numbers spreadsheet comes out as its tables only, without its charts, images or text boxes. Keynote presentations are not converted.
- **Errors.** A refusal comes back to the assistant as a sentence it can act on: the wrong password, the page range that does not exist, the limit of the free trial, the key to set. A cancelled call stops the transfer and leaves no file behind.
- **Without a key.** The server starts and lists its tools; a call explains where to set it.

Every request carries `User-Agent: conv2pdf-mcp/<version>`. Mention it when you contact support: it tells your calls apart in the API's logs.

## Development

The server has no dependency: Node.js runs the sources as they are. It talks to its client over stdio and serves both eras of the protocol from the same process: revision 2026-07-28, where each request carries its protocol version, and the earlier revisions (2025-11-25 down to 2024-11-05), which start with an `initialize` handshake.

```bash
npm test
```

runs the tests against a fake Conv2pdf API on a local port: no key and no network are needed.

The tools of the server and the extensions `convert_to_pdf` routes on follow what the live API publishes (`GET /v1/tools`): our monitoring compares them every day, and says when the API gains a tool or an extension that the server does not have.

### Plugin

`plugin/` holds the Claude Code plugin: its manifest, the `.mcp.json` that starts the published package with `npx`, a `package.json` and a `package-lock.json` that lock this package, the skill, `plugin/skills/conv2pdf/SKILL.md`, and `plugin/README.md`, the text of the listing in the Claude directory. `.claude-plugin/marketplace.json` is the catalog that lets Claude Code install the plugin from this repository. Neither is part of the npm package. `npm test` checks that the plugin is at the version of the package, starts that version and locks it, that the skill names the tools the server has, and that the texts of the plugin install nothing.

The Claude directory sets three rules for `plugin/`. `.mcp.json` names an exact version of the package. The API key goes to the server as `CLAUDE_PLUGIN_OPTION_API_KEY`, which the server reads before `CONV2PDF_API_KEY`. The README and the skill name no server that the plugin does not declare, so the installation by hand is described only in this file. The directory also recommends the lockfile, and asks for one before it gives its Verified badge: Claude Code installs the locked package with the plugin, and `npx` starts the same version. Next to a lockfile, a skill may not pre-approve the tools of the server in `allowed-tools`.

```bash
claude plugin validate . --strict
claude --plugin-dir ./plugin
```

check the manifests, then start a session with the plugin loaded from the folder, without installing it. The server only starts once the version in `.mcp.json` is on npm. `plugin/.claude-plugin/icon.png` is the icon of the listing in the Claude directory: the directory takes it the first time the plugin is submitted, and a later change does not reach the listing. A user gets a change of the plugin or of the skill when the version changes: it ships with a release.

### Releasing

1. Set the version in `package.json`, `server.json`, `plugin/.claude-plugin/plugin.json` and `plugin/.mcp.json` (`conv2pdf-mcp@<version>`), and date its section in `CHANGELOG.md`.
2. Run `node scripts/plugin-lock.js`, then `npm test`. The script writes the lockfile of the plugin, with the hash of the package about to be published: run it again after any change to a file of the package, this one included.
3. Commit, then push a tag named after the version, without `main`: the **Publish** workflow checks the hash and publishes the package to npm through Trusted Publishing, with a provenance statement. Push `main` a few minutes later, once npm serves the version, since the plugin on `main` installs and starts it.
4. Publish the entry of the [MCP Registry](https://registry.modelcontextprotocol.io): `mcp-publisher login http --domain conv2pdf.com`, then `mcp-publisher publish`. The name `com.conv2pdf/conv2pdf` is proved by the public key served at `https://conv2pdf.com/.well-known/mcp-registry-auth`.
5. When the skill changed, upload it again to its [Agensi listing](https://www.agensi.io/skills/conv2pdf-convert-and-edit-pdfs-from-your-agent), as a new version: a ZIP of a `conv2pdf/` folder that holds the `SKILL.md`. Nothing updates the listing from this repository.
6. The [Claude directory](https://claude.ai/directory/manage) finds the new commit of `main` by itself, within about 6 hours, and checks it: look at the result on the page of the plugin.

## Resources

- [Conv2pdf API documentation](https://conv2pdf.com/en/api/docs/)
- [Conv2pdf skill on Agensi](https://www.agensi.io/skills/conv2pdf-convert-and-edit-pdfs-from-your-agent)
- [Model Context Protocol specification](https://modelcontextprotocol.io/specification/2026-07-28)
- [Conv2pdf privacy policy](https://conv2pdf.com/en/legal/privacy/)
- [Conv2pdf terms of service](https://conv2pdf.com/en/legal/terms/)

## Support

Open an [issue](https://github.com/conv2pdf/mcp/issues) or write to contact@conv2pdf.com.

## License

MIT, see [LICENSE](LICENSE).
