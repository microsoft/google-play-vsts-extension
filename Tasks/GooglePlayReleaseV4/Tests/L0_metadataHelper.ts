import assert = require('assert');
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { getCommonReleaseNotes } from '../modules/metadataHelper';

it('parses tagged release notes into one entry per language', async () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'play-notes-'));
    const changelogFile = path.join(directory, 'release-notes.txt');

    try {
        const changelog = '<en-US>  Bug <b>fixes</b>.  </en-US>\n' +
            '<!-- ignored -->\n' +
            '<fr-FR>Corrections.</fr-FR>\n' +
            '<it-IT>  </it-IT>';
        fs.writeFileSync(changelogFile, changelog, 'utf8');

        assert.deepStrictEqual(await getCommonReleaseNotes('es-ES', changelogFile, true), [
            { language: 'EN-US', text: 'Bug fixes.' },
            { language: 'FR-FR', text: 'Corrections.' }
        ]);
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
});
