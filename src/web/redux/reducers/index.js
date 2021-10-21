import { combineReducers } from "redux";
import inboxesReducer from "./inbox-reducer";
import userReducer from './user-reducer'
// import notify from './notifyReducer';
// import suggest from './suggestReducer'

const rootReducer = combineReducers({
  inbox: inboxesReducer,
  user: userReducer,
  // notify: notifyReducer,
  // suggest: suggestReducer,
});

export default rootReducer
