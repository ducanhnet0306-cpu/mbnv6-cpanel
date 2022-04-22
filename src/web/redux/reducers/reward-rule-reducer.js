import { rewardRuleAction } from 'redux/actions';
import { DEFAULT_MSG } from 'utils';

const initialState = {
  getRewardRulesAll: {
    rewardRulesAll: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  }
};
export default function rewardRuleReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    //Get ALL.
    case rewardRuleAction.getRewardRulesAll.REQUEST:
      return {
        ...state,
        getRewardRulesAll: {
          rewardRulesAll: [],
          loading: true
        }
      };

    case rewardRuleAction.getRewardRulesAll.SUCCESS:
      return {
        ...state,
        getRewardRulesAll: {
          rewardRulesAll: resp,
          loading: false
        }
      };

    case rewardRuleAction.getRewardRulesAll.FAILURE:
      return {
        ...state,
        getRewardRulesAll: {
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };

    default:
      return state;
  }
}
