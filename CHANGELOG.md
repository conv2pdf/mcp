# Changelog

## 1.5.0 (2026-12-28)

- The 15 tools declare the format of their answers (`outputSchema`): a client that writes code, or checks what it receives, knows the fields before the first call. The answers themselves do not change.
- The plugin has a lockfile with the hash of the package it starts, as the Claude directory recommends. Claude Code installs that package with the plugin.

## 1.4.1 (2026-12-28)

- The plugin starts the exact version of the server it was released with, `conv2pdf-mcp@1.4.1`, instead of the latest one on npm. If you had also added the server by hand, remove it with `claude mcp remove conv2pdf`: Claude Code would run both.
- The server also reads the API key from `CLAUDE_PLUGIN_OPTION_API_KEY`, the name the plugin now passes it under. `CONV2PDF_API_KEY` works as before in the other clients.
- Without a key, or with a key that is refused, the message also names the option of the plugin.
- The plugin has a README of its own, which says what it runs and what it sends.

## 1.4.0 (2026-12-07)

- `convert_to_pdf` also converts Apple Numbers spreadsheets (`.numbers`), which the `office-to-pdf` tool of the API accepts since December 6: their tables come out in the PDF, without their charts, images or text boxes. A Numbers file with no table gets a message that says so.
- A locked Pages or Numbers document gets a message that says to remove its password in the application, with the password hint its author left, when there is one.

## 1.3.1 (2026-12-02)

- The Conv2pdf API sells packs, paid once and valid 12 months from the latest pack, instead of monthly plans. A used-up or expired balance gets a message that points to the packs, and the messages, the tool descriptions, the skill and the README give the size and merge limits of the free trial and of the packs.
- The descriptions of the package and of the plugin, and the instructions given to the assistant, say "hosted in the EU".
- The plugin has a display name and an icon for the Claude directory, and the README links to the privacy policy and the terms of service.

## 1.3.0 (2026-11-18)

- `convert_to_pdf` also converts Markdown files (`.md`, `.markdown`) through the new `markdown-to-pdf` tool of the API: laid out as GitHub shows them, tables, task lists, highlighted code and math included. The file must be saved as UTF-8.
- A Markdown file given to another tool gets a message that says to use `convert_to_pdf`; a file that is not UTF-8, or that has nothing to lay out, gets a message that says so.

## 1.2.0 (2026-11-12)

- `convert_to_pdf` also converts XPS and OpenXPS documents (`.xps`, `.oxps`), the files of the Microsoft XPS Document Writer printer, through the new `xps-to-pdf` tool of the API.
- A file that holds an XPS document, given to another tool, gets a message that says to name it `.xps` or `.oxps` and use `convert_to_pdf`.

## 1.1.1 (2026-11-02)

- The repository moved to the conv2pdf organization: [github.com/conv2pdf/mcp](https://github.com/conv2pdf/mcp). The package, the plugin, the skill and `server.json` point there, and the plugin installs with `/plugin marketplace add conv2pdf/mcp`; the old address redirects.

## 1.1.0 (2026-10-26)

The server now covers every tool of the conv2pdf API.

- `convert_url_to_pdf` converts the public web page at an address to PDF, as a browser prints it. It takes no input file, so its `output_path` is required.
- `convert_to_pdf` also converts PostScript and EPS files (`.ps`, `.eps`) and HTML files (`.html`, `.htm`, `.xhtml`).
- `split_pdf` puts every page of a PDF in its own PDF file, returned in a ZIP file.
- `extract_pdf_pages` calls the `extract-pages` tool of the API and keeps the pages in the order they are written.
- A refused web page address or page range, a blank page and a single-page PDF to split get their own messages, which say what to change.

## 1.0.1 (2026-10-05)

- The instructions given to the assistant follow the quota rule of the API: a refused setting, such as a page range that does not exist, is no longer counted as a conversion. A file that conv2pdf reads and then refuses still is.
- README: on Windows, the Claude Code command needs `cmd /c` before `npx`.

## 1.0.0 (2026-10-05)

First release.

- Thirteen tools: `convert_to_pdf` (Office documents, Apple Pages, images, HEIC photos and EPUB e-books, chosen from the extension), `convert_heic_to_jpg`, `convert_pdf_to_word`, `convert_pdf_to_images`, `merge_pdfs`, `extract_pdf_pages`, `rotate_pdf`, `add_page_numbers`, `add_watermark`, `compress_pdf`, `protect_pdf`, `unlock_pdf` and `get_quota`.
- A tool reads the file at the path it is given, writes the result next to it or at `output_path`, never overwrites a file, and deletes the job from the conv2pdf server once the result is on disk.
- The tools that read a PDF, except `merge_pdfs`, open one that asks for a password when it is passed as `password`.
- Waits for `Retry-After` when the API rate-limits the key or its queue is full, twice at most and for delays of 30 seconds or less.
- stdio transport, no dependency, protocol revisions 2026-07-28 and 2025-11-25 down to 2024-11-05.
