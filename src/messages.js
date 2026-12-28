// What a refusal of the Conv2pdf API means, said to the model: it reads this text, so it
// must tell what to change or what to report to the user.

const PRICING_URL = 'https://conv2pdf.com/en/api/pricing/';
export const KEYS_URL = 'https://conv2pdf.com/en/dashboard/#developer';

// Where the user sets the key: the option of the Claude Code plugin, or the variable of the server.
const KEY_SETTING =
  'the "Conv2pdf API key" option of the Conv2pdf plugin in Claude Code (/plugin, Installed tab, conv2pdf, Configure options), ' +
  'or the CONV2PDF_API_KEY environment variable in the configuration of this MCP server';

export const NO_KEY =
  `No Conv2pdf API key. Set ${KEY_SETTING}. ` +
  `Keys are created in the Developer tab of the Conv2pdf dashboard: ${KEYS_URL}`;

// A table entry for a value from the API, never a property every object inherits.
const own = (table, key) => (typeof key === 'string' && Object.hasOwn(table, key) ? table[key] : undefined);

const megabytes = (bytes) => `${Math.round(bytes / (1024 * 1024))} MB`;

const OFFICE_ELSEWHERE = 'This file is an office document: use convert_to_pdf, with the extension of its real format.';
const IMAGE_ELSEWHERE = 'This file is an image: use convert_to_pdf, with the extension of its real format.';
const WEB_PAGE = 'This file contains a web page, not the expected document.';

// Why an address was refused (`cause` of `invalid_url`).
const URL_CAUSES = {
  malformed: 'Write the full address, starting with https:// or http://.',
  scheme: 'Only http and https addresses can be converted.',
  credentials: 'Remove the user name and password from the address: Conv2pdf opens the page without signing in.',
  private_address: 'Conv2pdf only opens public web pages, not addresses of a private or local network.',
  local_name: 'Conv2pdf only opens public web pages, not names of a local network.',
  too_long: 'The address is too long.',
};

// Why a page range was refused (`cause` of `invalid_page_range`), once the range reads.
function rangeCause(body) {
  if (body.cause === 'page_zero') return 'Page numbers start at 1.';
  if (body.cause === 'beyond_last_page') {
    return Number.isInteger(body.total_pages)
      ? `The PDF has ${body.total_pages} page${body.total_pages === 1 ? '' : 's'}.`
      : 'A page is beyond the last page of the PDF.';
  }
  if (body.cause === 'whole_document') {
    return 'These pages are the whole document, in its order: the result would be the same PDF.';
  }
  return 'Use page numbers and ranges separated by commas, such as 1-5,7,10-12.';
}

// What Conv2pdf found in a file that does not match the tool (`detected_type`).
const CONTENT_HINTS = {
  postscript: 'This file is a PostScript document: give it the .ps or .eps extension and use convert_to_pdf.',
  pdf: 'This file is already a PDF.',
  epub: 'This file is an EPUB e-book: give it the .epub extension and use convert_to_pdf.',
  xps: 'This file is an XPS document: give it the .xps or .oxps extension and use convert_to_pdf.',
  markdown: 'This file is a Markdown document: give it the .md extension and use convert_to_pdf.',
  text_encoding:
    'This Markdown file is not saved as UTF-8, and its accented characters would come out garbled: save it as UTF-8 and try again.',
  pages: OFFICE_ELSEWHERE,
  docx: OFFICE_ELSEWHERE,
  xlsx: OFFICE_ELSEWHERE,
  pptx: OFFICE_ELSEWHERE,
  odt: OFFICE_ELSEWHERE,
  ods: OFFICE_ELSEWHERE,
  odp: OFFICE_ELSEWHERE,
  odg: OFFICE_ELSEWHERE,
  png: IMAGE_ELSEWHERE,
  jpeg: IMAGE_ELSEWHERE,
  gif: IMAGE_ELSEWHERE,
  webp: IMAGE_ELSEWHERE,
  tiff: IMAGE_ELSEWHERE,
  heic: 'This file is a HEIC photo: give it the .heic extension and use convert_to_pdf or convert_heic_to_jpg.',
  html: 'This file is a web page: give it the .html extension and use convert_to_pdf.',
  xml: WEB_PAGE,
  svg: WEB_PAGE,
  text: 'This file contains plain text, not the expected document.',
  image_corrupt: 'This image is damaged or incomplete.',
  zip_corrupt: 'This file is damaged or incomplete.',
  msg: 'This file is an Outlook message (.msg), not a document.',
  iwork_keynote:
    'This file is a Keynote presentation, which Conv2pdf does not convert. In Keynote, choose File > Export To > PDF.',
  iwork: 'Conv2pdf converts Apple Pages documents and Numbers spreadsheets, named with their .pages or .numbers extension.',
};

// One entry per code of the `error` field, as text or built from the response body.
const MESSAGES = {
  invalid_api_key: `Conv2pdf did not accept the API key. Check ${KEY_SETTING}. Keys are created in the Developer tab of the Conv2pdf dashboard: ${KEYS_URL}`,
  account_not_provisioned: `This API key has no Conv2pdf API account. Open the Developer tab of the Conv2pdf dashboard: ${KEYS_URL}`,
  quota_exceeded: `The Conv2pdf balance of this API key is used up. Buy a pack to keep converting: ${PRICING_URL}`,
  credits_expired: `The Conv2pdf balance of this API key has expired. Buy a pack to keep converting: ${PRICING_URL}`,
  rate_limited: (body, retryAfter) => `The Conv2pdf rate limit is reached. Try again in ${retryAfter} seconds.`,
  server_busy: (body, retryAfter) => `The Conv2pdf conversion queue is full. Try again in ${retryAfter} seconds.`,
  file_too_large: (body) =>
    `The file is larger than ${Number.isInteger(body.max_bytes) ? `the ${megabytes(body.max_bytes)} per file` : 'what'} this Conv2pdf account allows: 10 MB during the free trial, 200 MB from the first pack. Pricing: ${PRICING_URL}`,
  payload_too_large: 'The request is larger than Conv2pdf accepts.',
  plan_limit_files: `This Conv2pdf account does not merge that many files at once: 2 during the free trial, up to 20 from the first pack. Pricing: ${PRICING_URL}`,
  not_enough_files: 'Merging needs at least 2 PDFs.',
  too_many_files: 'Conv2pdf merges up to 20 PDFs at a time.',
  unsupported_content: (body) =>
    own(CONTENT_HINTS, body.detected_type) ||
    'The content of the file does not match this tool: Conv2pdf checks what the file contains, not only its name.',
  unsupported_format: 'Conv2pdf cannot read this image format. Use a PNG, JPG, WebP, GIF or TIFF image.',
  empty_file: 'The file is empty.',
  source_unreadable: 'Conv2pdf could not read this file: it may be damaged or incomplete.',
  field_required: (body) => `The "${typeof body.field === 'string' ? body.field : 'required'}" field is empty.`,
  invalid_page_range: (body) =>
    `The pages${typeof body.range === 'string' ? ` "${body.range}"` : ''} are not valid. ${rangeCause(body)}`,
  invalid_rotation: 'The rotation must be 90, 180 or 270 degrees.',
  invalid_format: 'This format is not accepted by the tool.',
  invalid_quality: 'The quality must be low, medium or high.',
  password_protected: (body) =>
    body.detected_type === 'iwork'
      ? `This Pages or Numbers document is locked with a password, which Conv2pdf cannot open: remove the password in the application, then convert it again.${typeof body.password_hint === 'string' && body.password_hint.trim() ? ` Its author left this password hint: "${body.password_hint.trim().slice(0, 200)}".` : ''}`
      : 'The file is protected with a password. For a PDF, remove it first with unlock_pdf. A DRM-protected e-book or a locked iWork document cannot be converted.',
  needs_password: 'The PDF asks for a password to open: pass it as "password".',
  wrong_password: 'The password does not open this PDF.',
  password_too_short: (body) => `The password must have at least ${Number.isInteger(body.min) ? body.min : 6} characters.`,
  password_too_long: (body) => `The password must have at most ${Number.isInteger(body.max) ? body.max : 64} characters.`,
  pdf_already_protected: 'The PDF is already protected with a password. Remove it first with unlock_pdf.',
  pdf_not_protected: 'The PDF has no password or restriction to remove.',
  pdf_scanned_needs_ocr: 'This PDF is a scan without text, so it cannot be converted to Word.',
  pdf_too_many_pages: 'The PDF has too many pages for this tool.',
  too_many_pages: (body) =>
    Number.isInteger(body.max_pages)
      ? `The document has more than the ${body.max_pages.toLocaleString('en-US')} pages this tool accepts.`
      : 'The document has too many pages for this tool.',
  unsupported_characters: 'The watermark text has no character Conv2pdf can print: use Latin letters, digits and punctuation.',
  epub_blank_output:
    'This e-book cannot be converted: its pages are full-screen images (comics, picture books, manga), and their layout does not survive the conversion to PDF.',
  epub_too_long: 'The e-book is longer than the 1,500 pages Conv2pdf converts at once.',
  numbers_no_table:
    'This Numbers file contains no table, and Conv2pdf converts only the tables of a Numbers file. For its charts, images and text boxes, ask the user to export it from Numbers with File > Export To > PDF.',
  pdf_single_page: 'This PDF has a single page: there is nothing to split.',
  ps_blank_output:
    'This PostScript file draws no page: a file that only holds a font or a library of procedures, or whose program fails, produces none.',
  markdown_blank_output: 'This Markdown file has nothing to lay out: it is empty, or holds only its front matter.',
  html_blank_output:
    'This HTML file prints as a blank page: nothing in it is drawn when printed. It may be empty, or hide its content for printing.',
  invalid_url: (body) => `This web page address cannot be converted. ${own(URL_CAUSES, body.cause) ?? ''}`.trim(),
  url_unreachable: 'The web page could not be reached. Check the address, and that the site is online and public.',
  url_http_error: (body) =>
    `The web page answered with an error${Number.isInteger(body.http_status) ? ` (HTTP ${body.http_status})` : ''}. Check that the address opens in a browser without signing in: Conv2pdf opens the page without a session.`,
  url_blocked:
    'The web page leads to a private network address: Conv2pdf only opens public web pages, and the page or one of its redirects points to a private or local network.',
  url_blank_page:
    'The web page prints as a blank page: its content may need a login, or be hidden for printing.',
  no_file_expected: 'convert_url_to_pdf takes the address of a web page, not a file.',
  tool_not_found: 'Conv2pdf does not offer this tool: update the conv2pdf-mcp package.',
  output_too_large: 'The result is too large to be delivered.',
  // The API refunds the quota on these two, and on a refused setting (page range, rotation,
  // password length). A refusal that follows the reading of the file (unreadable or scanned
  // PDF, too many pages) stays counted.
  conversion_failed: 'Conv2pdf could not process this file. The failure is on its side and is not counted against the quota.',
  conversion_timeout: 'The conversion took too long and was stopped. It is not counted against the quota.',
  file_expired: 'The converted file is no longer available on Conv2pdf.',
  job_deleted: 'The conversion was deleted on Conv2pdf before it could be downloaded.',
};
MESSAGES.missing_bearer_token = MESSAGES.invalid_api_key;

/**
 * The text of a tool error for an ApiError. A tool words a code itself through `overrides`,
 * when the general text would point the model at the wrong fix.
 */
export function apiErrorText(error, overrides = {}) {
  const { status, body, code, retryAfter } = error;
  const message = own(overrides, code) ?? own(MESSAGES, code);
  if (message) return typeof message === 'function' ? message(body, retryAfter) : message;
  if (status === 401) return MESSAGES.invalid_api_key;
  if (status >= 500) {
    return 'Conv2pdf is temporarily unavailable: try again in a few minutes.';
  }
  return code ? `Conv2pdf refused the request (${code}).` : `Conv2pdf returned HTTP ${status}.`;
}
