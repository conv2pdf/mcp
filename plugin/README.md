# Conv2pdf plugin for Claude Code

Convert and edit the files of your computer from Claude Code: Office documents, images, e-books and web pages to PDF, PDFs to Word or to images, and merging, splitting, compressing, protecting or numbering PDFs. Conv2pdf is hosted in the EU.

## What it contains

- **The Conv2pdf MCP server**, which Claude Code starts on your computer. It is the npm package [`conv2pdf-mcp`](https://www.npmjs.com/package/conv2pdf-mcp), started with `npx` at the exact version written in the plugin. Claude Code also installs that version with the plugin, from a lockfile that holds its hash. It is plain JavaScript without any dependency, and its source is in [this repository](https://github.com/conv2pdf/mcp). It reads the file a tool is given, sends it to the Conv2pdf API and writes the result next to it, without ever overwriting a file. Its tools:
  - to PDF: `convert_to_pdf` (Word, Excel, PowerPoint, OpenDocument, Pages, Numbers, images, HEIC, EPUB, PostScript, XPS, Markdown and HTML files) and `convert_url_to_pdf` (a public web page);
  - from PDF: `convert_pdf_to_word` and `convert_pdf_to_images`;
  - on PDFs: `merge_pdfs`, `extract_pdf_pages`, `split_pdf`, `rotate_pdf`, `add_page_numbers`, `add_watermark`, `compress_pdf`, `protect_pdf` and `unlock_pdf`;
  - also `convert_heic_to_jpg` for iPhone photos, and `get_quota`, which returns the balance of your account, for free.
- **The `conv2pdf` skill**, which tells Claude which tool to call, in which order, and what a call costs.

## Setup

1. Install [Node.js](https://nodejs.org) 22 or later.
2. Create an account on [conv2pdf.com](https://conv2pdf.com/en/api/). The free trial includes 100 conversions, valid for 12 months; after that, you buy [packs](https://conv2pdf.com/en/api/pricing/) when you need them, with no subscription.
3. Create an API key, which starts with `cpdf_live_`, in the **Developer** tab of your dashboard.
4. Enable the plugin. Claude Code asks for the key and keeps it in the credential store of the system, not in a settings file. To change it later: `/plugin`, **Installed** tab, conv2pdf, **Configure options**.

Then ask for what you need: "convert report.docx to PDF", "merge these three PDFs", "compress scan.pdf and protect it with a password".

## Data

- The server talks only to `https://api.conv2pdf.com`. It sends the files you ask Claude to convert, the settings of the conversion, such as a page range, a watermark text or the password of a PDF, and the address of a web page to convert, with your API key in the `Authorization` header. Conv2pdf runs on OVHcloud servers in France.
- The files are deleted from Conv2pdf as soon as the result is on your disk, and after one hour at the latest. When a conversion fails, the uploaded file is kept for 72 hours to find the cause, then deleted.
- Technical logs keep the IP address for 14 days, and the tool, the name and size of the file and the status of the conversion for 30 days. For a web page, the name is its host and path, without the query string.
- [Privacy policy](https://conv2pdf.com/en/legal/privacy/) · [Terms of service](https://conv2pdf.com/en/legal/terms/)

## Support

Read the [API documentation](https://conv2pdf.com/en/api/docs/), open an [issue](https://github.com/conv2pdf/mcp/issues) or write to contact@conv2pdf.com.

## License

MIT.
