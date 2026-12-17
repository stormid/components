import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import validate from '../../src/index.js';

const message = () => document.getElementById('name-error').textContent;

const type = value => {
    const field = document.getElementById('name');
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return new Promise(resolve => setTimeout(resolve, 0));
};

const setup = options => {
    document.body.innerHTML = `<form>
        <label for="name">Name</label>
        <span id="name-error" data-valmsg-for="name"></span>
        <input id="name" name="name" data-val="true" data-val-required="Enter a name">
    </form>`;
    return validate('form', { errorSummary: true, ...options })[0];
};

describe('Validate > Unit > realTimeValidation option', () => {

    it('should validate in real time after a failed submit by default, or when undefined', async () => {
        for (const options of [ {}, { realTimeValidation: undefined }, { realTimeValidation: true } ]) {
            const validator = setup(options);
            await validator.validate();
            await type('A');
            assert.strictEqual(message(), '');
        }
    });

    it('should leave errors and the summary in place until the next submit when false', async () => {
        const validator = setup({ realTimeValidation: false });
        await validator.validate();

        await type('A');
        assert.strictEqual(message(), 'Enter a name');
        assert.strictEqual(document.querySelectorAll('.error-summary li').length, 1);

        assert.strictEqual(await validator.validate(), true);
        assert.strictEqual(message(), '');
        assert.strictEqual(document.querySelector('.error-summary'), null);
    });

    it('should not show new errors until the next submit when false', async () => {
        const validator = setup({ realTimeValidation: false });
        await validator.validate();
        await type('A');
        await validator.validate();

        await type('');
        assert.strictEqual(message(), '');

        assert.strictEqual(await validator.validate(), false);
        assert.strictEqual(message(), 'Enter a name');
    });

    it('should not validate a group added later in real time when false', async () => {
        const validator = setup({ realTimeValidation: false });
        await validator.validate();
        validator.removeGroup('name');
        validator.addGroup([ document.getElementById('name') ]);
        await validator.validate();

        await type('A');
        assert.strictEqual(message(), 'Enter a name');
    });

    it('should still validate a group through the API when false', async () => {
        const validator = setup({ realTimeValidation: false });
        await validator.validate();
        await type('A');

        assert.strictEqual(await validator.validateGroup('name'), true);
        assert.strictEqual(message(), '');
    });
});
