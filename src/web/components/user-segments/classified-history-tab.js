import React, { useState } from 'react';
import {
  Typography,
  Box,
  CircularProgress,
  Link,
  Stack,
  IconButton
} from '@mui/material';
import { SimpleTable, Truncate } from 'components/common';
import {
  copyToClipboard,
  formatDateTime,
  getProcessState,
  getServices,
  getStatus
} from 'utils';
import { ClassifiedType } from 'components/classified';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { device } from 'styles/break-points';
import { useGetCityName, useGetUsernameById, useIsMobile } from 'hooks';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { resources } from 'resources';
import { userServices } from 'services';
import { toast } from 'react-toastify';

const TitleCategory = styled(Typography)`
  display: flex;
  flex-direction: row;
  .source {
    padding-left: 30px;
  }
  ${device.down.lg`
     flex-direction: column;
     color:gray;
    .source{
      padding-left: 0px;
    }
  `}
`;

// Case: Viêc làm
const Jobs = 2;
// Case: Viêc tìm người
const JobType = 3;

const ClassifiedHistoryTab = ({
  data,
  loading,
  hideExpandBody = false,
  classifiedType = ClassifiedType.Common
}) => {
  const [classified, setClassified] = useState(null);
  const getCityById = useGetCityName();
  const isMobile = useIsMobile();
  const [phones, setPhones] = useState({});
  const getUsernameById = useGetUsernameById();

  const isPostFree = isFree => {
    return isFree ? '(Tin miễn phí)' : '';
  };

  const getPostedBy = row =>
    row.is_anonymous ? 'Đại lý đăng hộ' : 'Khách đăng';

  const isJobType = data =>
    (data.category_id === Jobs && data.subcategory_id === JobType) || false;

  const getCreator = item =>
    item.created_by !== item.user_id
      ? getUsernameById(item.created_by)
      : item.user_id;

  const getUpdater = item =>
    item.updated_by !== item.user_id
      ? getUsernameById(item.updated_by)
      : item.user_id;

  const getClassifiedReviewUrl = id => {
    let url = `/${resources.page.reviewClassified}#id=${id}`;
    return url;
  };

  const renderSourceName = name =>
    classified != ClassifiedType ? (
      <span className="source">Nguồn đăng: {name}</span>
    ) : (
      ''
    );

  const onCopyPhone = async (id, classifiedId) => {
    let findPhone = '';

    if (!phones[classifiedId]) {
      const resp = await userServices.getUserPhones({ id: id });

      if (resp.success && resp.response.length > 0) {
        findPhone = resp.response.find(p => p.is_default === true);
      }
      setPhones({ [classifiedId]: findPhone.phone, ...phones });
      copyToClipboard(findPhone.phone);
      toast.success(`Đã sao chép số điện thoại ${findPhone.phone}`);
    } else {
      copyToClipboard(phones[classifiedId]);
      toast.success(`Đã sao chép số điện thoại ${phones[classifiedId]}`);
    }
  };

  const defaultColumnData = [
    { label: 'STT', id: 'index', align: 'center', width: 10 },
    {
      id: 'content',
      label: 'Nội Dung',
      minWidth: 500,
      width: 800,
      render: (row, index) => {
        return (
          <>
            <Box sx={{ maxWidth: 800, overflow: 'hidden', py: 1 }}>
              <Link href={getClassifiedReviewUrl(row.id)}>
                <a>
                  <Typography
                    variant="h5"
                    color="blue"
                    sx={{ fontFamily: 'Times New Roman' }}
                  >
                    <Truncate line="2" data={row.title} />{' '}
                  </Typography>
                </a>
              </Link>
              <TitleCategory
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                <span>
                  Chuyên mục: {row.category_name} &gt; {row.subcategory_name}
                </span>
                {renderSourceName(row.source_name)}
              </TitleCategory>

              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                Khu vực: {getCityById(row.city_id)} &gt;{' '}
                {getCityById(row.district_id)}
              </Typography>

              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                {row.content}
              </Typography>
              <Typography
                variant="subtitle1"
                color="gray"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                Giá: {row.price === 0 ? 'Thỏa thuận' : row.price_display}
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                <Truncate
                  line="1"
                  data={row.body}
                  hideExpand={hideExpandBody}
                />
              </Typography>
            </Box>
          </>
        );
      }
    },
    {
      id: 'info',
      label: 'Thông tin',
      minWidth: 500,
      render: (row, index) => {
        return (
          <>
            <Stack direction="row" spacing={2} justifyContent="space-between">
              {row.service_id > 0 ? (
                <>
                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Mã tin: {row.id}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      <Stack spacing={1} direction="row" alignItems="center">
                        <span>Tài khoản: {row.user_id}</span>
                        <div>
                          <span
                            style={{ color: 'blue', cursor: 'pointer' }}
                            onClick={() => onCopyPhone(row.user_id, row.id)}
                          >
                            {phones[row.id] ? phones[row.id] : 'Copy SĐT'}
                          </span>
                          <IconButton
                            onClick={() => onCopyPhone(row.user_id, row.id)}
                            sx={{ padding: isMobile ? 0 : 1 }}
                          >
                            <ContentCopyIcon
                              sx={{ color: 'blue' }}
                              fontSize="small"
                            />
                          </IconButton>
                        </div>
                      </Stack>
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Dịch vụ: {getServices(row.service_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Bắt đầu: {formatDateTime(row.service_start)}
                    </Typography>

                    <Typography
                      variant="subtitle2"
                      color={row.service_end_color}
                    >
                      Kết thúc: {formatDateTime(row.service_end)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      {`Trạng thái: ${getProcessState(
                        row.process_state
                      )} ${isPostFree(row?.is_free)}`}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người tạo: {getCreator(row)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người sửa: {getUpdater(row)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người duyệt: {getUsernameById(row.processed_by)}
                    </Typography>
                  </Stack>

                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Ngày hiển thị: {formatDateTime(row.publish_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Nhân viên chăm sóc:{' '}
                      {row.manage_by == 0 || row.manage_by == undefined
                        ? 'Không có'
                        : getUsernameById(row.manage_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái tin: {getStatus(row.status_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Lượt xem: {row.total_views} - Lượt gọi:{' '}
                      {row.total_call || 0}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      {isJobType(row) &&
                        `Ứng tuyển: ${row.total_applies || 0} - `}
                      Lượt chat: {row.total_chat || 0}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Tổng lượt liên hệ: {row.total_contacts || 0}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày tạo:
                      {formatDateTime(row.created)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày sửa: {formatDateTime(row.updated)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày duyệt: {formatDateTime(row.processed_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người đăng: {getPostedBy(row)}
                    </Typography>
                  </Stack>
                </>
              ) : (
                <>
                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Mã tin: {row.id}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      <Stack spacing={1} direction="row" alignItems="center">
                        <span>Tài khoản: {row.user_id}</span>
                        <div>
                          <span
                            style={{ color: 'blue', cursor: 'pointer' }}
                            onClick={() => onCopyPhone(row.user_id, row.id)}
                          >
                            {phones[row.id] ? phones[row.id] : 'Copy SĐT'}
                          </span>
                          <IconButton
                            onClick={() => onCopyPhone(row.user_id, row.id)}
                            sx={{ padding: isMobile ? 0 : 1 }}
                          >
                            <ContentCopyIcon
                              sx={{ color: 'blue' }}
                              fontSize="small"
                            />
                          </IconButton>
                        </div>
                      </Stack>
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Dịch vụ: {getServices(row.service_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      {`Trạng thái: ${getProcessState(
                        row.process_state
                      )} ${isPostFree(row?.is_free)}`}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người tạo: {getCreator(row)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người sửa: {getUpdater(row)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người duyệt: {getUsernameById(row.processed_by)}
                    </Typography>
                  </Stack>

                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Ngày hiển thị: {formatDateTime(row.publish_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Nhân viên chăm sóc:{' '}
                      {row.manage_by == 0 || row.manage_by == undefined
                        ? 'Không có'
                        : getUsernameById(row.manage_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái tin: {getStatus(row.status_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Lượt xem: {row.total_views} - Lượt gọi:{' '}
                      {row.total_call || 0}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      {isJobType(row) &&
                        `Ứng tuyển: ${row.total_applies || 0} - `}
                      Lượt chat: {row.total_chat || 0}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày tạo:
                      {formatDateTime(row.created)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày sửa: {formatDateTime(row.updated)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày duyệt: {formatDateTime(row.processed_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người đăng: {getPostedBy(row)}
                    </Typography>
                  </Stack>
                </>
              )}
            </Stack>
          </>
        );
      }
    }
  ];

  const columns = [...defaultColumnData];

  if (loading)
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress size={24} sx={{ mb: 1 }} />
        <Box>Đang tải dữ liệu...</Box>
      </Box>
    );
  if (!data?.length)
    return <Box sx={{ p: 3, textAlign: 'center' }}>Không có dữ liệu</Box>;
  return (
    <SimpleTable
      columns={columns}
      rows={data?.slice(0, 6) || []}
      // sx={{ maxHeight: 400 }}
    />
  );
};

export default ClassifiedHistoryTab;
