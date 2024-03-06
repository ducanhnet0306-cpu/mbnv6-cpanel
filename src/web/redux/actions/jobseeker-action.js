import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { jobseekerServices } from 'services';

const type = 'JOBSEEKERS';

export const jobseekerAction = {
  /* Get listing */
  getJobseekers: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },
  CLEAN_MESSAGE_GET_LISTING: `${type}_CLEAN_MESSAGE_GET_LISTING`,
  cleanMessageGetListing: () =>
    action(jobseekerAction.CLEAN_MESSAGE_GET_LISTING),
  getJobseekersTotal: {
    ...createRequestTypes(`${type}_GET_LISTING_TOTAL`)
  },

  saga: {
    *watchAll() {
      const saga = jobseekerAction.saga;
      const items = [saga.watchGetJobseekers, saga.watchGetJobseekersTotal];
      yield utilAction.watchAll(items);
    },
    *watchGetJobseekers() {
      yield takeEvery(jobseekerAction.getJobseekers.REQUEST, getJobseekers);
    },
    *watchGetJobseekersTotal() {
      yield takeEvery(
        jobseekerAction.getJobseekersTotal.REQUEST,
        getJobseekersTotal
      );
    }
  }
};

const getJobseekers = utilAction.bind(
  jobseekerAction.getJobseekers,
  jobseekerServices.getJobseekers
);

const getJobseekersTotal = utilAction.bind(
  jobseekerAction.getJobseekersTotal,
  jobseekerServices.getJobseekersTotal
);
