import { combineReducers } from "redux";
import inboxesReducer from "./inbox-reducer";
import userReducer from './user-reducer';
import functionReducer from "./function-reducer";
// import notify from './notifyReducer';
// import suggest from './suggestReducer'

const rootReducer = combineReducers({
  func: functionReducer,
  inbox: inboxesReducer,
  user: userReducer,
  
  // notify: notifyReducer,
  // suggest: suggestReducer,
});

export default rootReducer
