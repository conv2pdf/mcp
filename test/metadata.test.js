// What the npm package, the MCP Registry entry and the Claude Code plugin must agree on.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { test } from 'node:test';

import { createTools } from '../src/tools.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');
const entry = require('../server.json');
const plugin = require('../plugin/.claude-plugin/plugin.json');
const marketplace = require('../.claude-plugin/marketplace.json');
const pluginServers = require('../plugin/.mcp.json');
const pluginPackage = require('../plugin/package.json');
const pluginLock = require('../plugin/package-lock.json');

test('the registry entry describes this package, at this version', () => {
  const [npm] = entry.packages;
  assert.equal(entry.packages.length, 1);
  assert.equal(npm.registryType, 'npm');
  assert.equal(npm.identifier, pkg.name);
  assert.equal(npm.version, pkg.version);
  assert.equal(entry.version, pkg.version);
  // The registry checks the ownership of the package through this name.
  assert.equal(entry.name, pkg.mcpName);
});

test('the registry entry fits the limits of the registry schema', () => {
  assert.match(entry.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
  assert.ok(entry.description.length <= 100, `description is ${entry.description.length} characters long`);
  assert.ok(entry.title.length <= 100);
  assert.deepEqual(npm(entry).environmentVariables.map((variable) => variable.name), ['CONV2PDF_API_KEY']);
  assert.equal(npm(entry).environmentVariables[0].isSecret, true);
});

test('the changelog has a section for this version, and the package ships what it runs', async () => {
  const changelog = await fs.readFile(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  assert.match(changelog, new RegExp(`^## ${pkg.version.replaceAll('.', '\\.')} `, 'm'));
  assert.deepEqual(pkg.files, ['bin', 'src']);
  assert.equal(pkg.bin['conv2pdf-mcp'], 'bin/conv2pdf-mcp.js');
  assert.equal(pkg.dependencies, undefined);
});

test('the plugin is at the version of the package, and the marketplace of this repository lists it', () => {
  assert.equal(plugin.version, pkg.version);
  assert.equal(marketplace.plugins.length, 1);
  const [listed] = marketplace.plugins;
  assert.equal(listed.name, plugin.name);
  assert.equal(listed.source, './plugin');
  // Claude Code reads the version of plugin.json first: it is written there only.
  assert.equal(listed.version, undefined);
});

test('the plugin starts this package, with the API key of its option', () => {
  const server = pluginServers.mcpServers.conv2pdf;
  // The Claude directory refuses a package without an exact version: each release changes it here too.
  assert.deepEqual([server.command, ...server.args], ['npx', '-y', `${pkg.name}@${pkg.version}`]);
  // The only variable name the directory accepts for the api_key option.
  assert.deepEqual(server.env, { CLAUDE_PLUGIN_OPTION_API_KEY: '${user_config.api_key}' });
  // Sensitive: the key goes to the credential store of the system, not to a settings file.
  assert.equal(plugin.userConfig.api_key.sensitive, true);
});

// scripts/plugin-lock.js writes both files. The Publish workflow checks the hash itself, against the
// package it is about to publish.
test('the lockfile of the plugin locks this package alone, from the npm registry', () => {
  const dependencies = { [pkg.name]: pkg.version };
  assert.deepEqual(pluginPackage, { dependencies });
  assert.equal(pluginLock.lockfileVersion, 3);
  const { '': root, [`node_modules/${pkg.name}`]: locked, ...others } = pluginLock.packages;
  assert.deepEqual(root, { dependencies });
  assert.deepEqual(others, {});
  assert.equal(locked.version, pkg.version);
  assert.equal(locked.resolved, `https://registry.npmjs.org/${pkg.name}/-/${pkg.name}-${pkg.version}.tgz`);
  assert.match(locked.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
});

test('the skill names every tool of the server, and no tool it does not have', async () => {
  const skill = await fs.readFile(new URL('../plugin/skills/conv2pdf/SKILL.md', import.meta.url), 'utf8');
  const tools = createTools({ api: {}, hasKey: false }).tools.map((tool) => tool.name);
  for (const tool of tools) assert.ok(skill.includes(`\`${tool}\``), `the skill does not name ${tool}`);
  const named = [...skill.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map((match) => match[1]);
  const fields = ['output_path', 'size_bytes'];
  assert.deepEqual(named.filter((name) => !tools.includes(name) && !fields.includes(name)), []);
});

test('the skill has the front matter the Agent Skills format asks for', async () => {
  const skill = await fs.readFile(new URL('../plugin/skills/conv2pdf/SKILL.md', import.meta.url), 'utf8');
  const [, frontMatter] = skill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const field = (name) => frontMatter.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1].trim();
  // The name is the one of the folder of the skill.
  assert.equal(field('name'), 'conv2pdf');
  assert.ok(field('description').length <= 1024, `description is ${field('description').length} characters long`);
  assert.ok(field('compatibility').length <= 500);
  // Next to a lockfile, the Claude directory refuses a skill that pre-approves the tools of the server.
  assert.equal(field('allowed-tools'), undefined);
});

// The Claude directory shows this README on the listing, and refuses a plugin whose text adds a server
// the plugin does not declare: the installation by hand stays in the README of the repository.
test('the plugin has a README of its own, and its texts install nothing', async () => {
  const read = (name) => fs.readFile(new URL(`../plugin/${name}`, import.meta.url), 'utf8');
  const readme = await read('README.md');
  for (const text of [readme, await read('skills/conv2pdf/SKILL.md')]) {
    assert.doesNotMatch(text, /mcp add|npx -y|npm install|marketplace add|mcpServers|#installation|CONV2PDF_API_KEY/);
  }
  // The links of the listing are read from it.
  for (const link of ['legal/privacy/', 'legal/terms/', 'api/docs/']) {
    assert.ok(readme.includes(`https://conv2pdf.com/en/${link}`), `the README does not link to ${link}`);
  }
});

function npm(server) {
  return server.packages[0];
}
