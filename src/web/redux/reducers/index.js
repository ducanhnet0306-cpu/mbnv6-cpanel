import { combineReducers } from 'redux';
import functionReducer from './function-reducer';
import inboxesReducer from './inbox-reducer';
import otpReducer from './otp-reducer';
import citiesReducer from './cities-reducer';
import roleReducer from './role-reducer';
import userReducer from './user-reducer';
import userRoleReducer from './userRole-reducer';

// import notify from './notifyReducer';
// import suggest from './suggestReducer';

const rootReducer = combineReducers({
  func: functionReducer,
  inbox: inboxesReducer,
  user: userReducer,
  role: roleReducer,
  otp: otpReducer,
  cities: citiesReducer,
  userRole: userRoleReducer

  // notify: notifyReducer,
  // suggest: suggestReducer,
});

export default rootReducer;
