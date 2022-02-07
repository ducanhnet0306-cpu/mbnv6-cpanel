import { combineReducers } from 'redux';
import functionReducer from './function-reducer';
import inboxesReducer from './inbox-reducer';
import otpReducer from './otp-reducer';
import citiesReducer from './cities-reducer';
import roleReducer from './role-reducer';
import userReducer from './user-reducer';
import userRoleReducer from './userRole-reducer';
import wardReducer from './ward-reducer';
import cityReducer from './city-reducer';
import districtReducer from './district-reducer';

// import notify from './notifyReducer';
// import suggest from './suggestReducer';

const rootReducer = combineReducers({
  func: functionReducer,
  inbox: inboxesReducer,
  user: userReducer,
  role: roleReducer,
  otp: otpReducer,
  userRole: userRoleReducer,
  ward: wardReducer,
  city: cityReducer,
  district: districtReducer
  cities: citiesReducer

  // notify: notifyReducer,
  // suggest: suggestReducer,
});

export default rootReducer;
