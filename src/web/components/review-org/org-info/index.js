import { Box } from 'components/layout/common';
import EditOrgInfo from './edit-info';
import ViewOrgInfo from './view-info';
import { useEffect, useState } from 'react';

/** Chuyển qua form edit khi chưa được cpanel thao tác duyệt (duyệt/từ chối duyệt). */
const isFormEdit = org =>
  org.is_rejected === null || org.is_rejected === undefined;

const OrgInfo = ({ rejectErrors = [], data = {}, onSubmit }) => {
  const [isEdit, setIsEdit] = useState(isFormEdit(data.org));

  useEffect(() => {
    if (data) {
      setIsEdit(isFormEdit(data.org));
    }
  }, [data]);

  return (
    <Box fullWidth>
      {isEdit ? (
        <EditOrgInfo
          data={data}
          onSubmit={onSubmit}
          rejectErrors={rejectErrors}
        />
      ) : (
        <ViewOrgInfo data={data} onEdit={() => setIsEdit(true)} />
      )}
    </Box>
  );
};

export default OrgInfo;
