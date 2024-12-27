import EditOrgInfo from './edit-info';
import ViewOrgInfo from './view-info';
import { forwardRef, useEffect, useState } from 'react';
import { EditLink, WhiteBox } from '../style';
import { Chip, Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { getBlockOrgStatusColor } from '..';
import { BlockOrgStatusId, OrgStatusId } from 'utils';

export const OrgEditType = { newOrg: 1, reSubmit: 2, existedOrg: 3 };

const OrgInfo = forwardRef((props, ref) => {
  const {
    rejectErrors = [],
    data = {},
    onDeleteFile,
    setDisabledSubmit
  } = props;
  const { self } = useSelector(state => state.user);

  const isNewOrg =
    (!data.org_approved || Object.keys(data.org_approved).length === 0) &&
    (!data.org_old || Object.keys(data.org_old) === 0);

  // Thay đổi org có sẵn hoặc nhiều user submit trùng DN khi chưa có org.
  const isChangeExistedOrg =
    data.org_approved && Object.keys(data.org_approved).length > 0;

  // Sửa DN khi chưa được duyệt (khi chưa có org).
  const isReSubmit =
    data.org && data.org_old && Object.keys(data.org_old).length > 0;

  const getEditType = () => {
    if (isNewOrg) return OrgEditType.newOrg;

    if (isReSubmit) return OrgEditType.reSubmit;

    if (isChangeExistedOrg) return OrgEditType.existedOrg;

    return null;
  };

  const checkIsFormEdit = () => {
    // Nếu đã hủy liên kết thì luôn hiện form view.
    if (data.status_id === OrgStatusId.unlinked) {
      return false;
    }

    // Case tạo mới thì hiển thị form edit khi chưa có trạng thái duyệt.
    if (isNewOrg) {
      return !('is_rejected' in data.org);
    }

    // Case sửa DN khi chưa có org nếu có field thay đổi thì form edit.
    if (isReSubmit) {
      return Object.keys(data.differences_old).some(
        key => data.differences_old[key] === true
      );
    }

    // Case sửa DN đã tồn tại nếu có field thay hoặc trạng thái chờ duyệt đổi thì form edit.
    if (isChangeExistedOrg) {
      return (
        data.org.status_id === BlockOrgStatusId.wait_to_review ||
        Object.keys(data.differences_approved).some(
          key => data.differences_approved[key] === true
        )
      );
    }
  };

  const [isEdit, setIsEdit] = useState(() => checkIsFormEdit(data.org));
  const [isClickEdit, setIsClickEdit] = useState(false);

  useEffect(() => {
    if (data) {
      setIsEdit(checkIsFormEdit(data.org));
    }
  }, [data]);

  const onEdit = () => {
    if (!isUnlink) {
      setIsEdit(true);
      setDisabledSubmit(false);
      setIsClickEdit(true);
    }
  };

  const statusColor = getBlockOrgStatusColor(data?.org);

  const hasEditRole = self?.is_operator === true;

  const isUnlink = data?.status_id === OrgStatusId.unlinked;
  const showReviewTextLink = !isEdit && hasEditRole;

  return (
    <WhiteBox>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Thông tin doanh nghiệp
          </Typography>

          {data?.org?.status_id && (
            <Chip
              label={data.org.status_name}
              sx={{ backgroundColor: statusColor, color: '#fff' }}
            />
          )}

          {showReviewTextLink && (
            <EditLink onClick={onEdit} isDisabled={isUnlink}>
              Duyệt lại
            </EditLink>
          )}
        </Stack>

        {isEdit ? (
          <EditOrgInfo
            data={data}
            ref={ref}
            rejectErrors={rejectErrors}
            onDeleteFile={onDeleteFile}
            setDisabledSubmit={setDisabledSubmit}
            editType={getEditType()}
            isClickEdit={isClickEdit}
          />
        ) : (
          <ViewOrgInfo data={data} />
        )}
      </Stack>
    </WhiteBox>
  );
});

OrgInfo.displayName = 'OrgInfo';

export default OrgInfo;
