import { expect, test } from 'bun:test';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('the tree has the asked folders and files, most of them ignored, in one commit', () => {
	const dir = mkdtempSync(join(tmpdir(), 'large-tree-test-'));
	const tree = join(dir, 'tree');
	const run = (...command: string[]) => {
		const { exitCode, stdout, stderr } = Bun.spawnSync(command, { cwd: dir });
		expect(stderr.toString()).toBe('');
		expect(exitCode).toBe(0);
		return stdout.toString();
	};
	run(join(import.meta.dir, 'large-tree'), tree, '1000', '5000');
	const entries = readdirSync(tree, { recursive: true, withFileTypes: true }).filter(entry => !`${entry.parentPath}/${entry.name}`.startsWith(join(tree, '.git/')) && entry.name !== '.git');
	const folders = entries.filter(entry => entry.isDirectory());
	expect(folders.length + 1).toBe(1000);
	expect(entries.length - folders.length).toBe(5000);
	expect(run('git', '-C', tree, 'ls-files').trim().split('\n').length).toBe(51);
	expect(run('git', '-C', tree, 'status', '--porcelain')).toBe('');
	expect(run('git', '-C', tree, 'rev-list', '--count', 'HEAD').trim()).toBe('1');
	rmSync(dir, { recursive: true });
});
