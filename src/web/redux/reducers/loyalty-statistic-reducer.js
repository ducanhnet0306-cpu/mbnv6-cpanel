import { loyaltyStatisticAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const datas = {
  details: [
    {
      user_name: 'anonymous',
      manage_by: '0',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 0,
      rank_silver: 0,
      rank_bronze: 0,
      rank_normal: 258165,
      total: 0,
      total_rank: 258165
    },
    {
      user_name: 'hcm.thuan.tran',
      manage_by: '1609560',
      full_name: 'Ngọc Thuận',
      rank_diamond: 0,
      rank_platium: 2,
      rank_gold: 1,
      rank_silver: 7,
      rank_bronze: 37,
      rank_normal: 918,
      total: 0,
      total_rank: 965
    },
    {
      user_name: 'hn.hiep.nguyen',
      manage_by: '1686911',
      full_name: 'Trọng Hiệp',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 3,
      rank_silver: 9,
      rank_bronze: 82,
      rank_normal: 811,
      total: 0,
      total_rank: 905
    },
    {
      user_name: 'hn.thu.vu',
      manage_by: '1686897',
      full_name: 'Vũ Thị Thu',
      rank_diamond: 1,
      rank_platium: 0,
      rank_gold: 3,
      rank_silver: 20,
      rank_bronze: 81,
      rank_normal: 786,
      total: 0,
      total_rank: 891
    },
    {
      user_name: 'hcm.phuc.le',
      manage_by: '1526036',
      full_name: 'Văn Phúc',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 2,
      rank_silver: 3,
      rank_bronze: 23,
      rank_normal: 803,
      total: 0,
      total_rank: 831
    },
    {
      user_name: 'hcm.tai.thieu',
      manage_by: '1686146',
      full_name: 'Văn Tài',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 1,
      rank_silver: 9,
      rank_bronze: 29,
      rank_normal: 775,
      total: 0,
      total_rank: 814
    },
    {
      user_name: 'hn.hien.vu',
      manage_by: '1685722',
      full_name: 'Vũ Thu Hiền',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 5,
      rank_silver: 11,
      rank_bronze: 48,
      rank_normal: 724,
      total: 0,
      total_rank: 788
    },
    {
      user_name: 'hcm.hoa.vu',
      manage_by: '1541710',
      full_name: 'Như Hoa',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 5,
      rank_silver: 10,
      rank_bronze: 54,
      rank_normal: 677,
      total: 0,
      total_rank: 747
    },
    {
      user_name: 'hcm.giao.nguyen',
      manage_by: '1700091',
      full_name: 'Quỳnh Giao',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 1,
      rank_silver: 9,
      rank_bronze: 42,
      rank_normal: 694,
      total: 0,
      total_rank: 747
    },
    {
      user_name: 'hn.huongnt.le',
      manage_by: '1560638',
      full_name: 'Thu Hương',
      rank_diamond: 2,
      rank_platium: 0,
      rank_gold: 2,
      rank_silver: 6,
      rank_bronze: 36,
      rank_normal: 692,
      total: 0,
      total_rank: 738
    },
    {
      user_name: 'hn.ngavt.nguyen',
      manage_by: '1597402',
      full_name: 'Huyền Nga',
      rank_diamond: 1,
      rank_platium: 0,
      rank_gold: 0,
      rank_silver: 3,
      rank_bronze: 41,
      rank_normal: 692,
      total: 0,
      total_rank: 737
    },
    {
      user_name: 'hcm.dao.trinh',
      manage_by: '1685856',
      full_name: 'Thúy Đào',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 4,
      rank_silver: 9,
      rank_bronze: 39,
      rank_normal: 646,
      total: 0,
      total_rank: 699
    },
    {
      user_name: 'hcm.phuong.nguyen',
      manage_by: '1609846',
      full_name: 'Thanh Phương',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 0,
      rank_silver: 2,
      rank_bronze: 34,
      rank_normal: 661,
      total: 0,
      total_rank: 698
    },
    {
      user_name: 'hcm.phuong.bui',
      manage_by: '1685865',
      full_name: 'Xuân Phương',
      rank_diamond: 0,
      rank_platium: 0,
      rank_gold: 2,
      rank_silver: 2,
      rank_bronze: 40,
      rank_normal: 639,
      total: 0,
      total_rank: 683
    },
    {
      user_name: 'thao.ngoc',
      manage_by: '1542300',
      full_name: 'Ngọc Thảo',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 2,
      rank_silver: 8,
      rank_bronze: 48,
      rank_normal: 612,
      total: 0,
      total_rank: 671
    },
    {
      user_name: 'hcm.hoan.bui',
      manage_by: '1721403',
      full_name: 'Công Hoan',
      rank_diamond: 0,
      rank_platium: 2,
      rank_gold: 1,
      rank_silver: 8,
      rank_bronze: 46,
      rank_normal: 605,
      total: 0,
      total_rank: 662
    },
    {
      user_name: 'hn.le.luong',
      manage_by: '1562481',
      full_name: 'Minh Lê',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 0,
      rank_silver: 6,
      rank_bronze: 31,
      rank_normal: 622,
      total: 0,
      total_rank: 660
    },
    {
      user_name: 'hn.tien.bui',
      manage_by: '1695715',
      full_name: 'Mạnh Tiến',
      rank_diamond: 0,
      rank_platium: 1,
      rank_gold: 1,
      rank_silver: 3,
      rank_bronze: 39,
      rank_normal: 613,
      total: 0,
      total_rank: 657
    },
    {
      user_name: 'hcm.nga.do',
      manage_by: '1539169',
      full_name: 'Hoàng Nga',
      rank_diamond: 1,
      rank_platium: 0,
      rank_gold: 2,
      rank_silver: 7,
      rank_bronze: 39,
      rank_normal: 601,
      total: 0,
      total_rank: 650
    },
    {
      user_name: 'hcm.anh.hoang',
      manage_by: '1711538',
      full_name: 'Hoàng Thị Anh',
      rank_diamond: 0,
      rank_platium: 2,
      rank_gold: 1,
      rank_silver: 6,
      rank_bronze: 38,
      rank_normal: 601,
      total: 0,
      total_rank: 648
    }
  ]
};

export const initialState = {
  statisticList: {
    list: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  total: 0,
  totals: {}
};

function loyaltyStatisticReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* Listing */
    case loyaltyStatisticAction.getLoyaltyStatistics.REQUEST:
      return {
        ...state,
        statisticList: {
          list: [],
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case loyaltyStatisticAction.getLoyaltyStatistics.SUCCESS: {
      const listing = response?.details?.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        statisticList: {
          list: listing,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case loyaltyStatisticAction.getLoyaltyStatistics.FAILURE: {
      return {
        ...state,
        statisticList: {
          list: datas.details,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltyStatisticAction.CLEAN_MESSAGE_GET_LISTING_LOYALTY_STATISTIC: {
      return {
        ...state,
        statisticList: {
          ...state.statisticList,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    // Total
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.REQUEST:
      return {
        ...state,
        total: 0,
        totals: {}
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.SUCCESS:
      return {
        ...state,
        total: response?.totals?.total,
        totals: response?.totals
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.FAILURE:
      return {
        ...state,
        total: 0,
        totals: {}
      };

    default:
      return state;
  }
}
export default loyaltyStatisticReducer;
