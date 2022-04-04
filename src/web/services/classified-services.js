import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL_DataMock =
  process.env.DataMock + '/v1/cpanel/classifieds/';
const usePrivateApi2 = () => useApi(LISTING_API_URL_DataMock, true);
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const classifiedServices = {
  getClassifiedNotExpired: p =>
    usePrivateApi().get(`cpanel/classifieds/statistic-by-user?${stringify(p)}`),
  transfer: p => usePrivateApi().post('cpanel/classifieds/transfer', p),
  // classified.
  getClassifiedExpiresByUserId: p =>
    usePrivateApi().get(`cpanel/classifieds/expires-by-user?${stringify(p)}`),

  restoreClassified: p => usePrivateApi().post(`cpanel/classifieds/restore`, p),
  getClassifieds: p =>
    usePrivateApi().get(`cpanel/classifieds?${stringify(p)}`),
  getClassifiedApproval: () => usePrivateApi2().get(`classifieds`),
  // classified.
  undoClassifieds: p => usePrivateApi().put(`classifieds/${p.id}/undelete`, p),

  getReview: p =>
    new Promise(r => r({ success: true, response: classifiedToReviews[0] })),
  review: p =>
    new Promise(r =>
      setTimeout(() => {
        r({ success: true, response: { message: 'Duyệt tin thành công' } });
      }, 2000)
    ),
  getNext: () =>
    new Promise(r =>
      setTimeout(() => {
        r({ success: true, response: classifiedToReviews[1] });
      }, 2000)
    )
};

const classifiedToReviews = [
  {
    id: 113,
    post_id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    source_id: 0,
    category_id: 33,
    subcategory_id: 169,
    subcategory_code: 'subcategory_code',
    flow_id: 2,
    transtype_id: 0,
    city_id: 30,
    district_id: 363,
    ward_id: 10877,
    url: 'url',
    title: 'title 30 ky tu, title 30 ky tu',
    summary: 'summary',
    body: 'Bán nhà mặt tiền số 35 đường số 5, khu dân cư Trung Sơn, xã Bình Hưng, huyện Bình Chánh. Hướng chính tây, xinh xinh, kế gần trường Quốc Tế Bắc Mỹ, Singapore, ABC và Đại Học RMIT. Diện tích 5x20m, trệt, 2 lầu, sân thượng, phòng khách, bếp, 7 phòng riêng, 8 WC, tiện kinh doanh văn phòng, nhà nghỉ, căn hộ dịch vụ..., sổ hồng, giá bán 8,5 tỷ (tặng nội thất), thuê lại giá thỏa thuận nếu được.',
    address: 'address',
    phone: '0345678901',
    contact_name: 'contact_name',
    price: 1234567,
    covers: ['string'],
    images:
      '[{"ImageId":118113166,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/061/51f849d9ea764f5ab4741c92dca005a0.jpg"},{"ImageId":118113167,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/061/54c689e755404ffeacf6d7c9efcc5e07.jpg"},{"ImageId":118113168,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/062/c3395b18be6c43c3b267b1bb3e28b69a.jpg"},{"ImageId":118113169,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/063/3284eb15afe84c8b90d87288fc2d870f.jpg"},{"ImageId":118113170,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/063/b6ec32338d2443e68e0ac10e1c2652f1.jpg"},{"ImageId":118113171,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/064/ec8ef0d9ba5b4849ba489424f87cb3b1.jpg"},{"ImageId":118113172,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/065/57562c8e89ea4a5089575dc61bcb05d9.jpg"},{"ImageId":118113173,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/065/47f4c505396940eca0801e623e12bd7c.jpg"},{"ImageId":118113174,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/066/ebfcc14a73d049b8aa104896bde0c12f.jpg"},{"ImageId":118113175,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/067/d5c07b2301a54bc29ea7b6a6e7ae01a1.jpg"},{"ImageId":118113176,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/068/082db8a6ee694ef5ad58820f3ec535af.jpg"},{"ImageId":118113177,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/068/620e0d1c0442483b96da60457a8026cd.jpg"}]',
    video_url: 'youtube.com',
    total_images: 0,
    has_video: true,
    is_anonymous: true,
    is_seo: true,
    is_indexed: true,
    is_deleted: true,
    priority: 0,
    process_state: 0,
    processed_at: '2022-03-28T08:22:11.226Z',
    processed_by: 0,
    error_message: 'string',
    error_id: 0,
    error_times: 0,
    customer_id: 0,
    user_id: 0,
    agent_id: 0,
    refer_id: 0,
    refer_updated: 0,
    attributes: 'attributes',
    location: 'location',
    created_ip: 'created_ip',
    created_by: 0,
    updated_by: 0,
    created: '2022-03-28T08:22:11.226Z',
    updated: '2022-03-28T08:22:11.226Z',
    is_property: true,
    is_job: true,
    is_vehicle: true,

    property_type: 43,
    property_subtype: 2521,
    street_id: 994,
    project_id: 5436,
    bedroom: 3,
    bathroom: 2,
    area: 500,
    land_area: 420,
    living_area: 225,
    width: 10,
    length: 50,
    road_width: 10,
    street_number: 'street_number',
    street_number_display: true,
    unit_number: 'unit_number',
    unit_number_display: true,
    block: 'block',
    floor_number: 1,
    floors: 3,
    direction_id: 411,
    balcony_direction_id: 415,
    legal_id: 402,
    features: [245, 246, 252, 253],
    furnishing: 421,
    latitude: 0,
    longitude: 0,
    is_owner: true,

    publish: true,
    publish_at: '2022-03-28T08:22:11.226Z',
    is_hidden: true,
    hidden_at: '2022-03-28T08:22:11.226Z',
    is_expired: true,
    expired_at: '2022-03-28T08:22:11.226Z',
    service_id: 0,
    service_sort: 0,
    service_start: '2022-03-28T08:22:11.226Z',
    service_end: '2022-03-28T08:22:11.226Z',
    service_expired: true,
    up_schedule: '2022-03-28T08:22:11.226Z',
    up_latest: '2022-03-28T08:22:11.226Z',
    total_views: 0,
    total_favorites: 0
  },
  {
    id: 200,
    post_id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    source_id: 0,
    category_id: 33,
    subcategory_id: 169,
    subcategory_code: 'subcategory_code',
    flow_id: 2,
    transtype_id: 0,
    city_id: 30,
    district_id: 363,
    ward_id: 10877,
    url: 'url',
    title: 'title 30 ky tu, title 30 ky tu 200',
    summary: 'summary 200',
    body: `200000000 
    Bán nhà mặt tiền số 35 đường số 5, khu dân cư Trung Sơn, xã Bình Hưng, huyện Bình Chánh.
    Hướng chính tây, xinh xinh, kế gần trường Quốc Tế Bắc Mỹ, Singapore, ABC và Đại Học RMIT. 
    Diện tích 5x20m, trệt, 2 lầu, sân thượng, phòng khách, bếp, 7 phòng riêng, 8 WC, tiện kinh doanh văn phòng, nhà nghỉ, căn hộ dịch vụ..., sổ hồng, giá bán 8,5 tỷ (tặng nội thất), thuê lại giá thỏa thuận nếu được.`,
    address: 'address',
    phone: '0345678901',
    contact_name: 'contact_name',
    price: 912000000,
    covers: ['string'],
    images:
      '[{"ImageId":118113177,"url":"https://cloud1.muaban.net/images/thumb-detail/2022/01/09/068/620e0d1c0442483b96da60457a8026cd.jpg"}]',
    video_url: 'youtube.com/200',
    total_images: 0,
    has_video: true,
    is_anonymous: true,
    is_seo: true,
    is_indexed: true,
    is_deleted: true,
    priority: 0,
    process_state: 0,
    processed_at: '2022-03-28T08:22:11.226Z',
    processed_by: 0,
    error_message: 'string',
    error_id: 0,
    error_times: 0,
    customer_id: 0,
    user_id: 0,
    agent_id: 0,
    refer_id: 0,
    refer_updated: 0,
    attributes: 'attributes',
    location: 'location 200',
    created_ip: 'created_ip 200',
    created_by: 0,
    updated_by: 0,
    created: '2022-03-28T08:22:11.226Z',
    updated: '2022-03-28T08:22:11.226Z',
    is_property: true,
    is_job: true,
    is_vehicle: true,

    property_type: 43,
    property_subtype: 2521,
    street_id: 1113,
    project_id: 4813,
    bedroom: 3,
    bathroom: 2,
    area: 1000,
    land_area: 220,
    living_area: 425,
    width: 50,
    length: 20,
    road_width: 10,
    street_number: 'street_number 200',
    street_number_display: false,
    unit_number: 'unit_number',
    unit_number_display: true,
    block: 'block 200',
    floor_number: 1,
    floors: 3,
    direction_id: 411,
    balcony_direction_id: 415,
    legal_id: 402,
    features: [251, 252, 253, 249],
    furnishing: 421,
    latitude: 0,
    longitude: 0,
    is_owner: true,

    publish: true,
    publish_at: '2022-03-28T08:22:11.226Z',
    is_hidden: true,
    hidden_at: '2022-03-28T08:22:11.226Z',
    is_expired: true,
    expired_at: '2022-03-28T08:22:11.226Z',
    service_id: 0,
    service_sort: 0,
    service_start: '2022-03-28T08:22:11.226Z',
    service_end: '2022-03-28T08:22:11.226Z',
    service_expired: true,
    up_schedule: '2022-03-28T08:22:11.226Z',
    up_latest: '2022-03-28T08:22:11.226Z',
    total_views: 0,
    total_favorites: 0
  }
];
