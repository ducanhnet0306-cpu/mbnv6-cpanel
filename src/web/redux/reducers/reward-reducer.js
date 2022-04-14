import { rewardAction } from 'redux/actions/reward-action';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const initialState = {
  getRewards: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    rewards: []
  },
  deleteReward: { ...DEFAULT_MSG },
  publishReward: { ...DEFAULT_MSG }
};
export default function rewardReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    case rewardAction.CLEAR_ALL_GET_REWARDS:
      return {
        ...state,
        getRewards: {
          loading: false,
          pageCount: 0,
          rewards: [],
          message: { ...DEFAULT_MSG }
        },
        deleteReward: { ...DEFAULT_MSG },
        publishReward: { ...DEFAULT_MSG }
      };

    // Get rewards.
    case rewardAction.getRewards.REQUEST:
      return {
        ...state,
        getRewards: {
          loading: true,
          total: 0,
          rewards: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case rewardAction.getRewards.SUCCESS:
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const rewards = items.map((reward, index) => ({
        ...reward,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getRewards: {
          ...state.getRewards,
          loading: false,
          pageCount: pageInfo.pageCount,
          rewards
        }
      };
    case rewardAction.getRewards.FAILURE:
      return {
        ...state,
        getRewards: {
          ...state.getRewards,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // Publish reward.
    case rewardAction.publishReward.REQUEST:
      return { ...state, publishReward: { ...DEFAULT_MSG } };
    case rewardAction.publishReward.SUCCESS:
      return {
        ...state,
        publishReward: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case rewardAction.publishReward.FAILURE:
      return {
        ...state,
        publishReward: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Delete rewards
    case rewardAction.deleteReward.REQUEST:
      return { ...state, deleteReward: { ...DEFAULT_MSG } };
    case rewardAction.deleteReward.SUCCESS:
      return {
        ...state,
        deleteReward: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case rewardAction.deleteReward.FAILURE:
      return {
        ...state,
        deleteReward: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    default:
      return state;
  }
}
