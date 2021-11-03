import {createRequestTypes} from './index';



export const func = {
    getFunction : {...createRequestTypes('FUNCTION_GET_BY_ID')},
    getAllFunctions : {...createRequestTypes('FUNCTION_GET_ALL')},
}