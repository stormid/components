/* node:coverage disable */
import { DOTNET_CLASSNAMES, ERROR_SUMMARY_CLASSNAMES } from '../constants/index.js';

export default {
    preSubmitHook: undefined,
    submit: undefined,
    realTimeValidation: true,
    errorSummary: false,
    errorSummaryTitle: 'There is a problem',
    errorSummaryId: undefined,
    errorContainer: field => field.parentNode,
    classNames: {
        errorMessage: DOTNET_CLASSNAMES.ERROR,
        field: '',
        container: 'is--invalid',
        errorSummary: ERROR_SUMMARY_CLASSNAMES.SUMMARY,
        errorSummaryTitle: ERROR_SUMMARY_CLASSNAMES.TITLE,
        errorSummaryList: ERROR_SUMMARY_CLASSNAMES.LIST
    }
};
