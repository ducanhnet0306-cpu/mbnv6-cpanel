import { takeEvery } from 'redux-saga/effects'
import { utilAction, createRequestTypes } from './index';
import { userServices } from '../../services';

export const functionAction = {
  getFunctions: { ...createRequestTypes('FUNCTION_GET_ALL') },
  deleteFunctionById: { ...createRequestTypes('FUNCTION_DELETE_BY_ID') },
  cleanMessage: { ...createRequestTypes('FUNCTION_CLEAN_MESSAGE') },
  saga: {
    *watchAll() {
      const saga = functionAction.saga;
      const items = [saga.watchGetFunctions, saga.watchDeleteFunctionById];
      yield utilAction.watchAll(items)
    },
    *watchGetFunctions() {
      yield takeEvery(functionAction.getFunctions.REQUEST, getFunctions);
    },
    *watchDeleteFunctionById() {
      yield takeEvery(functionAction.deleteFunctionById.REQUEST, deleteFunctionById)
    },
  },
}

const getFunctions = utilAction.bind(functionAction.getFunctions, userServices.getFunctions)
const deleteFunctionById = utilAction.bind(functionAction.deleteFunctionById, userServices.deleteFunctionById)