import { combineReducers } from 'redux';
import cityReducer from './city-reducer';
import classifiedReducer from './classified-reducer';
import depositReducer from './deposit-reducer';
import functionReducer from './function-reducer';
import inboxesReducer from './inbox-reducer';
import otpReducer from './otp-reducer';
import roleReducer from './role-reducer';
import userReducer from './user-reducer';
import userRoleReducer from './user-role-reducer';
import wardReducer from './ward-reducer';
import classifiedReducer from './classified-reducer';
import invoiceReducer from './invoice-reducer';

const rootReducer = combineReducers({
  city: cityReducer,
  classified: classifiedReducer,
  deposit: depositReducer,
  func: functionReducer,
  inbox: inboxesReducer,
  otp: otpReducer,
  role: roleReducer,
  user: userReducer,
  userRole: userRoleReducer,
  ward: wardReducer,
  classified: classifiedReducer,
  invoice: invoiceReducer
});

export default rootReducer;
