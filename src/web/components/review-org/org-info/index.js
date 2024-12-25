import EditOrgInfo from './edit-info';
import ViewOrgInfo from './view-info';
import { forwardRef, useEffect, useState } from 'react';
import { EditLink, WhiteBox } from '../style';
import { Chip, Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { getOrgBlockStatusColor } from '..';

/** Chuyển qua form edit khi chưa được Đồng ý duyệt. */
const isFormEdit = org => !(org.is_rejected === false);

const OrgInfo = forwardRef((props, ref) => {
  const {
    rejectErrors = [],
    data = {},
    onDeleteFile,
    setDisabledSubmit
  } = props;
  const { self } = useSelector(state => state.user);

  const [isEdit, setIsEdit] = useState(() => isFormEdit(data.org));

  useEffect(() => {
    if (data) {
      setIsEdit(isFormEdit(data.org));
    }
  }, [data]);

  const onEdit = () => {
    setIsEdit(true);
    setDisabledSubmit(false);
  };

  const statusColor = getOrgBlockStatusColor(data?.org);

  const hasEditRole = self?.is_operator === true;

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

          {hasEditRole && !isEdit && (
            <EditLink onClick={onEdit}>Duyệt lại</EditLink>
          )}
        </Stack>

        {isEdit ? (
          <EditOrgInfo
            data={data}
            ref={ref}
            rejectErrors={rejectErrors}
            onDeleteFile={onDeleteFile}
            setDisabledSubmit={setDisabledSubmit}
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
