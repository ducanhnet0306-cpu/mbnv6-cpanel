import { rewardServices } from 'services/reward-services';
import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes, utilAction, action } from '.';
export const rewardAction = {
  CLEAR_ALL_GET_REWARDS: 'REWARDS_CLEAR_ALL_GET_REWARDS',
  clearAllGetRewards: () => action(rewardAction.CLEAR_ALL_GET_REWARDS),
  getRewards: { ...createRequestTypes('REWARD_GET_REWARDS') },
  publishReward: { ...createRequestTypes('REWARD_PUBLISH_REWARD') },
  deleteReward: { ...createRequestTypes('REWARD_DELETE_REWARD') },

  saga: {
    *watchAll() {
      const saga = rewardAction.saga;
      const items = [
        saga.watchGetRewards,
        saga.watchPublishReward,
        saga.watchDeleteReward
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
