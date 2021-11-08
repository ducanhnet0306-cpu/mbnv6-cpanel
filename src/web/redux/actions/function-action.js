import { action, createRequestTypes } from './index';

export const func = {
    getAllFunctions: { ...createRequestTypes('FUNCTION_GET_ALL') },

    deleteFunctionById: { ...createRequestTypes('FUNCTION_DELETE_BY_ID') },

    CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE',
    cleanMessage: () => action(func.CLEAN_MESSAGE, {})
}