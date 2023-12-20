import { rewardServices } from 'services/reward-services';
import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes, utilAction, action } from '.';
export const rewardAction = {
  CLEAR_ALL_GET_REWARDS: 'REWARDS_CLEAR_ALL_GET_REWARDS',
  clearAllGetRewards: () => action(rewardAction.CLEAR_ALL_GET_REWARDS),
  getRewards: { ...createRequestTypes('REWARD_GET_REWARDS') },
  publishReward: { ...createRequestTypes('REWARD_PUBLISH_REWARD') },
  deleteReward: { ...createRequestTypes('REWARD_DELETE_REWARD') },
  addReward: { ...createRequestTypes('REWARD_ADD_REWARD') },
  updateReward: { ...createRequestTypes('REWARD_UPDATE_REWARD') },
  getRewardById: { ...createRequestTypes('REWARD_GET_REWARD_BY_ID') },
  getRewardsByCode: { ...createRequestTypes('REWARD_GET_REWARDS_BY_CODE') },
  CLEAR_ALL_MODIFY_REWARD: 'REWARD_CLEAR_ALL_MODIFY_REWARD',
  clearAllModifyReward: () => action(rewardAction.CLEAR_ALL_MODIFY_REWARD),
  setRewardsDefault: { ...createRequestTypes('REWARD_SET_REWARDS_DEFAULT') },
  CLEAR_SET_REWARD_DEFAULT: 'REWARD_CLEAR_SET_REWARD_DEFAULT',
  clearSetRewardDefault: () => action(rewardAction.CLEAR_SET_REWARD_DEFAULT),
  saga: {
    *watchAll() {
      const saga = rewardAction.saga;
      const items = [
        saga.watchGetRewards,
        saga.watchPublishReward,
        saga.watchDeleteReward,
        saga.watchAddReward,
        saga.watchUpdateReward,
        saga.watchGetRewardById,
        saga.watchGetRewardsByCode,
        saga.watchSetRewardsDefault
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetRewards() {
      yield takeEvery(rewardAction.getRewards.REQUEST, getRewards);
    },
    *watchPublishReward() {
      yield takeEvery(rewardAction.publishReward.REQUEST, publishReward);
    },
    *watchDeleteReward() {
      yield takeEvery(rewardAction.deleteReward.REQUEST, deleteReward);
    },
    *watchAddReward() {
      yield takeEvery(rewardAction.addReward.REQUEST, addReward);
    },
    *watchUpdateReward() {
      yield takeEvery(rewardAction.updateReward.REQUEST, updateReward);
    },
    *watchGetRewardById() {
      yield takeEvery(rewardAction.getRewardById.REQUEST, getRewardById);
    },
    *watchGetRewardsByCode() {
      yield takeEvery(rewardAction.getRewardsByCode.REQUEST, getRewardsByCode);
    },
    *watchSetRewardsDefault() {
      yield takeEvery(
        rewardAction.setRewardsDefault.REQUEST,
        setRewardsDefault
      );
    }
  }
};
const getRewards = utilAction.bind(
  rewardAction.getRewards,
  rewardServices.getRewards
);

const publishReward = utilAction.bind(
  rewardAction.publishReward,
  rewardServices.publishReward
);

const deleteReward = utilAction.bind(
  rewardAction.deleteReward,
  rewardServices.deleteReward
);

const addReward = utilAction.bind(
  rewardAction.addReward,
  rewardServices.addReward
);

const updateReward = utilAction.bind(
  rewardAction.updateReward,
  rewardServices.updateReward
);

const getRewardById = utilAction.bind(
  rewardAction.getRewardById,
  rewardServices.getRewardById
);

const getRewardsByCode = utilAction.bind(
  rewardAction.getRewardsByCode,
  rewardServices.getRewardsByCode
);

const setRewardsDefault = utilAction.bind(
  rewardAction.setRewardsDefault,
  rewardServices.setRewardsDefault
);
