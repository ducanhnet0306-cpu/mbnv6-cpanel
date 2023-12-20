import { rewardAction } from 'redux/actions/reward-action';
import { resources } from 'resources';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const initialState = {
  getRewards: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    rewards: []
  },
  deleteReward: { loading: false, message: { ...DEFAULT_MSG } },
  publishReward: { loading: false, message: { ...DEFAULT_MSG } },
  modifyReward: { id: undefined, loading: false, message: { ...DEFAULT_MSG } },
  getRewardById: { reward: undefined, message: { ...DEFAULT_MSG } },
  rewardsByCode: [],
  rewardDefault: { message: { ...DEFAULT_MSG } }
};
export default function rewardReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    case rewardAction.CLEAR_ALL_MODIFY_REWARD:
      return {
        ...state,
        getRewardById: { reward: undefined, message: { ...DEFAULT_MSG } },
        modifyReward: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };

    case rewardAction.CLEAR_ALL_GET_REWARDS:
      return {
        ...state,
        getRewards: {
          loading: false,
          pageCount: 0,
          rewards: [],
          message: { ...DEFAULT_MSG }
        },
        deleteReward: { loading: false, message: { ...DEFAULT_MSG } },
        publishReward: { loading: false, message: { ...DEFAULT_MSG } }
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
          rewards,
          total: total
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
      return {
        ...state,
        publishReward: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case rewardAction.publishReward.SUCCESS:
      return {
        ...state,
        publishReward: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case rewardAction.publishReward.FAILURE:
      return {
        ...state,
        publishReward: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Delete rewards
    case rewardAction.deleteReward.REQUEST:
      return {
        ...state,
        deleteReward: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case rewardAction.deleteReward.SUCCESS:
      return {
        ...state,
        deleteReward: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case rewardAction.deleteReward.FAILURE:
      return {
        ...state,
        deleteReward: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //Reward (add/update )
    case rewardAction.addReward.REQUEST:
    case rewardAction.updateReward.REQUEST:
      return {
        ...state,
        modifyReward: {
          ...state.modifyReward,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case rewardAction.addReward.SUCCESS:
      return {
        ...state,
        modifyReward: {
          id: resp.id,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: resources.common.addSuccess
          }
        }
      };
    case rewardAction.updateReward.SUCCESS:
      return {
        ...state,
        modifyReward: {
          ...state.modifyReward,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case rewardAction.addReward.FAILURE:
    case rewardAction.updateReward.FAILURE:
      return {
        ...state,
        modifyReward: {
          ...state.modifyReward,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //get reward by id
    case rewardAction.getRewardById.REQUEST:
      return {
        ...state,
        getRewardById: { reward: undefined, message: { ...DEFAULT_MSG } }
      };
    case rewardAction.getRewardById.SUCCESS:
      return {
        ...state,
        getRewardById: {
          ...initialState.getRewardById,
          reward: resp
        }
      };
    case rewardAction.getRewardById.FAILURE:
      return {
        ...state,
        getRewardById: {
          ...state.getRewardById,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //get reward by code
    case rewardAction.getRewardsByCode.REQUEST:
      return {
        ...state,
        rewardsByCode: []
      };

    case rewardAction.getRewardsByCode.SUCCESS:
      return {
        ...state,
        rewardsByCode: resp
      };

    case rewardAction.getRewardsByCode.FAILURE:
      return {
        ...state,
        rewardsByCode: []
      };

    //set rewardDefault
    case rewardAction.setRewardsDefault.REQUEST:
      return {
        ...state,
        rewardDefault: {
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case rewardAction.setRewardsDefault.SUCCESS:
      return {
        ...state,
        rewardDefault: {
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case rewardAction.setRewardsDefault.FAILURE:
      return {
        ...state,
        rewardDefault: {
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //clear message
    case rewardAction.CLEAR_SET_REWARD_DEFAULT:
      return {
        ...state,
        rewardDefault: { message: { ...DEFAULT_MSG } }
      };
    default:
      return state;
  }
}
