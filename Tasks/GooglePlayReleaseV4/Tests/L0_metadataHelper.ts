import assert = require('assert');
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { getCommonReleaseNotes } from '../modules/metadataHelper';

async function readReleaseNotes(changelog: string, containLanguageTags: boolean) {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'play-notes-'));
    const changelogFile = path.join(directory, 'release-notes.txt');

    try {
        fs.writeFileSync(changelogFile, changelog, 'utf8');
        return await getCommonReleaseNotes('es-ES', changelogFile, containLanguageTags);
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
}

it('parses nonempty tagged release notes in file order', async () => {
    const changelog = '<en-US>  Bug <b>fixes</b> &amp; improvements.  </en-US>\n' +
        '<!-- ignored comment -->\n' +
        'Ignored text\n' +
        '<fr-FR>Corrections.</fr-FR>\n' +
        '<it-IT>  </it-IT>';

    assert.deepStrictEqual(await readReleaseNotes(changelog, true), [
        { language: 'EN-US', text: 'Bug fixes & improvements.' },
        { language: 'FR-FR', text: 'Corrections.' }
    ]);
});

it('uses the configured language and keeps untagged release notes as plain text', async () => {
    const notes = 'Bug fixes &amp; improvements.\r\nSupports <b>literal markup</b>.';

    assert.deepStrictEqual(await readReleaseNotes(` \r\n${notes}\r\n `, false), [
        { language: 'es-ES', text: notes }
    ]);
});
