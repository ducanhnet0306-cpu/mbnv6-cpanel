import { Box } from 'components/layout/common';
import EditOrgInfo from './edit-info';
import ViewOrgInfo from './view-info';

const OrgInfo = ({ reviewErrors = [], data, onSubmit }) => {
  /** Chuyển qua form edit khi chưa được cpanel thao tác duyệt (duyệt/từ chối duyệt). */
  const isEdit = data.is_rejected === null || data.is_rejected === undefined;

  return (
    <Box fullWidth>
      {isEdit ? (
        <EditOrgInfo
          data={data}
          onSubmit={onSubmit}
          reviewErrors={reviewErrors}
        />
      ) : (
        <ViewOrgInfo data={data} />
      )}
    </Box>
  );
};

export default OrgInfo;
