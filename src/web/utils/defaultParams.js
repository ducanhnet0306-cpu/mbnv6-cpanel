import { format } from 'date-fns';
import {
  classified_source,
  DATE_RANGE_TYPES,
  getOnlyDate,
  resetTime
} from 'utils';
import { yesterday, tenDaysAgo } from 'components/common/date-filter/date';

const defaultLimit = 20;
const createStartDate = date => {
  return format(date, 'yyyy-MM-dd');
};
const createEndDate = date => {
  return format(date, 'yyyy-MM-dd');
};
export const defaultInvocieParams = {
  date_type: 'created',
  start_date: createStartDate(new Date(tenDaysAgo)),
  end_date: createEndDate(new Date()),
  paygate_id: 0,
  status: 0,
  manage_by: 0,
  keyword_type: 'phone',
  keyword: '',
  key_date: DATE_RANGE_TYPES.TEN_DAYS,
  limit: defaultLimit,
  offset: 0
};

export const defaultClassifiedParams = {
  process_state: 0,
  date_type: 'created',
  source_id: classified_source[0].value,
  start_date: createStartDate(new Date(tenDaysAgo)),
  end_date: createEndDate(new Date()),
  keyword_type: 'phone',
  keyword_type_staff: 'updatedBy',
  keyword: '',
  keyword_staff: 0,
  service_id: '',
  city_id: 0,
  category_id: 0,
  key_date: DATE_RANGE_TYPES.TEN_DAYS,
  limit: defaultLimit,
  offset: 0,
  get_user_id: 'get'
};

export const defaultCouponParams = {
  keyword: '',
  keyword_type: 'phone',
  use_type: 0,
  date_type: 'create',
  start_date: getOnlyDate(new Date()),
  end_date: getOnlyDate(new Date()),
  site_id: 1,
  reward_id: 0,
  reward_type_id: 0,
  status: 0
};

export const defaultTranParams = {
  code: '',
  phone: '',
  code_type: 'all',
  paygate_id: 0,
  tran_type_id: 0,
  tran_channel_id: 0,
  date_type: 'tran_date',
  start_date: getOnlyDate(new Date(yesterday)),
  end_date: getOnlyDate(new Date()),
  limit: defaultLimit,
  offset: 0,
  manage_data: { type: -1, manage_id: -1 },
  manage_id: -1
};

export const defaultAgentsParams = {
  agent_type_id: 0,
  city_id: 0,
  date_type: 0,
  status: 0,
  manage_by: 0,
  start_date: getOnlyDate(new Date(tenDaysAgo)),
  end_date: getOnlyDate(new Date()),
  key_date: 1,
  offset: 0,
  limit: defaultLimit
};
