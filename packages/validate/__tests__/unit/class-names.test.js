import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import validate from '../../src/index.js';

const classNames = {
    errorMessage: 'ds_question__error-message',
    field: field => field.type === 'file' ? 'ds_file-upload__input--error' : 'ds_input--error',
    container: 'ds_question--error',
    errorSummary: 'ds_error-summary',
    errorSummaryTitle: 'ds_error-summary__title',
    errorSummaryList: 'ds_error-summary__list'
};
const errorContainer = field => field.closest('.ds_question');

const has = (id, className) => document.getElementById(id).classList.contains(className);

const setValue = (id, value) => {
    const field = document.getElementById(id);
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return new Promise(resolve => setTimeout(resolve, 0));
};

const question = `<form>
    <div class="ds_question" id="question">
        <label for="name">Name</label>
        <span id="name-error" class="field-validation-valid" data-valmsg-for="name"></span>
        <div id="wrapper"><input id="name" name="name" data-val="true" data-val-required="Enter a name"></div>
    </div>
</form>`;

const date = `<form>
    <div class="ds_question" id="question">
        <span data-valmsg-for="date" id="date-error"></span>
        <span data-valmsg-for="day" id="day-error"></span>
        <span data-valmsg-for="month" id="month-error"></span>
        <div id="day-wrapper"><input id="day" name="day" data-val="true" data-val-required="Enter a day"></div>
        <div id="month-wrapper"><input id="month" name="month" data-val="true" data-val-required="Enter a month"></div>
    </div>
</form>`;

describe('Validate > Unit > classNames', () => {

    it('should keep the default class names when no options are passed', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { errorSummary: true });
        await validator.validate();

        assert.ok(has('name-error', 'error-message'));
        assert.ok(has('wrapper', 'is--invalid'));
        assert.strictEqual(document.getElementById('name').className, '');
        assert.ok(document.querySelector('.error-summary .error-summary__title'));
        assert.ok(document.querySelector('.error-summary .error-summary__list'));
    });

    it('should use the class names passed on the message, field and container, and remove them once valid', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames, errorContainer });
        await validator.validate();

        assert.ok(has('name-error', 'ds_question__error-message'));
        assert.ok(!has('name-error', 'error-message'));
        assert.ok(!has('name-error', 'field-validation-valid'));
        assert.ok(has('name', 'ds_input--error'));
        assert.ok(has('question', 'ds_question--error'));
        assert.ok(!has('wrapper', 'is--invalid'));

        await setValue('name', 'A');

        assert.ok(!has('name-error', 'ds_question__error-message'));
        assert.ok(has('name-error', 'field-validation-valid'));
        assert.ok(!has('name', 'ds_input--error'));
        assert.ok(!has('question', 'ds_question--error'));
    });

    it('should keep the defaults for class names that are not passed', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames: { field: 'invalid' } });
        await validator.validate();

        assert.ok(has('name', 'invalid'));
        assert.ok(has('name-error', 'error-message'));
        assert.ok(has('wrapper', 'is--invalid'));
    });

    it('should keep every default when classNames is missing, or a key is undefined', async () => {
        for (const option of [ undefined, null, {}, { errorMessage: undefined, container: undefined } ]) {
            document.body.innerHTML = question;
            const [ validator ] = validate('form', { classNames: option, errorContainer: undefined });
            await validator.validate();

            assert.ok(has('name-error', 'error-message'));
            assert.ok(has('wrapper', 'is--invalid'));
        }
    });

    it('should accept several class names separated by spaces', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames: { errorMessage: 'one two', field: ' three  four ' } });
        await validator.validate();

        assert.ok(has('name-error', 'one') && has('name-error', 'two'));
        assert.ok(has('name', 'three') && has('name', 'four'));
    });

    it('should use the class name on an error message it creates', async () => {
        document.body.innerHTML = '<form><label for="name">Name</label><input id="name" name="name" data-val="true" data-val-required="Enter a name"></form>';
        const [ validator ] = validate('form', { classNames });
        await validator.validate();

        assert.strictEqual(document.getElementById('name-error-message').className, 'ds_question__error-message');
    });

    it('should vary the field class name by field when passed a function', async () => {
        document.body.innerHTML = '<form><label for="file">File</label><input type="file" id="file" name="file" data-val="true" data-val-required="Choose a file"></form>';
        const [ validator ] = validate('form', { classNames });
        await validator.validate();

        assert.ok(has('file', 'ds_file-upload__input--error'));
        assert.ok(!has('file', 'ds_input--error'));
    });

    it('should not add a container class when errorContainer returns nothing', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames, errorContainer: () => null });
        await validator.validate();

        assert.strictEqual(document.querySelector('.ds_question--error'), null);
        assert.ok(has('name', 'ds_input--error'));
    });

    it('should use the class names passed on the error summary', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames, errorSummary: true });
        await validator.validate();

        assert.ok(document.querySelector('.ds_error-summary h2.ds_error-summary__title'));
        assert.ok(document.querySelector('.ds_error-summary ul.ds_error-summary__list'));
        assert.strictEqual(document.querySelector('.error-summary'), null);
    });

    it('should take over a server-rendered summary that has the class name passed', async () => {
        document.body.innerHTML = `<div class="ds_error-summary"><ul><li><a href="#name">Enter a name</a></li></ul></div>${question}`;
        const [ validator ] = validate('form', { classNames, errorSummary: true });
        await validator.validate();

        assert.strictEqual(document.querySelectorAll('.ds_error-summary').length, 1);
    });

    it('should remove the class names when the form is reset', async () => {
        document.body.innerHTML = question;
        const [ validator ] = validate('form', { classNames, errorContainer });
        await validator.validate();
        document.querySelector('form').dispatchEvent(new Event('reset'));

        assert.strictEqual(document.querySelector('.ds_input--error, .ds_question--error, .ds_question__error-message'), null);
    });
});

describe('Validate > Unit > fields and containers shared by groups', () => {

    it('should keep a field invalid on submit when another group it belongs to is valid', async () => {
        document.body.innerHTML = date;
        const [ validator ] = validate('form');
        validator.addMethod('date', () => true, 'Enter a real date', [ document.getElementById('day'), document.getElementById('month') ]);
        await validator.validate();

        assert.ok(has('day-wrapper', 'is--invalid'));
        assert.strictEqual(document.getElementById('day').getAttribute('aria-invalid'), 'true');
    });

    it('should keep a container invalid until every group in it is valid', async () => {
        document.body.innerHTML = date;
        const [ validator ] = validate('form', { classNames, errorContainer });
        await validator.validate();

        await setValue('day', '1');
        assert.ok(!has('day', 'ds_input--error'));
        assert.ok(has('month', 'ds_input--error'));
        assert.ok(has('question', 'ds_question--error'));

        await setValue('month', '1');
        assert.ok(!has('question', 'ds_question--error'));
    });

    it('should keep a field invalid until every group it belongs to is valid', async () => {
        document.body.innerHTML = date;
        const day = document.getElementById('day');
        const [ validator ] = validate('form', { classNames, errorContainer });
        validator.addMethod('date', () => day.value === '2', 'Enter a real date', [ day, document.getElementById('month') ]);
        await validator.validate();

        await setValue('day', '1');
        assert.ok(has('day', 'ds_input--error'));
        assert.strictEqual(day.getAttribute('aria-invalid'), 'true');

        await setValue('day', '2');
        assert.ok(!has('day', 'ds_input--error'));
        assert.strictEqual(day.hasAttribute('aria-invalid'), false);
    });

    it('should clear a removed group without clearing a group that shares its container', async () => {
        document.body.innerHTML = date;
        const [ validator ] = validate('form', { classNames, errorContainer });
        await validator.validate();

        validator.removeGroup('day');
        assert.ok(!has('day', 'ds_input--error'));
        assert.ok(has('question', 'ds_question--error'));

        validator.removeGroup('month');
        assert.ok(!has('question', 'ds_question--error'));
    });
});
