import { Box } from 'components/layout/common';
import EditOrgInfo from './edit-info';
import ViewOrgInfo from './view-info';
import { useEffect, useState } from 'react';

/** Chuyển qua form edit khi chưa được cpanel thao tác duyệt (duyệt/từ chối duyệt). */
const isFormEdit = data =>
  data.is_rejected === null || data.is_rejected === undefined;

const OrgInfo = ({ reviewErrors = [], data, onSubmit }) => {
  const [isEdit, setIsEdit] = useState(isFormEdit(data));

  useEffect(() => {
    setIsEdit(isFormEdit(data));
  }, [data]);

  return (
    <Box fullWidth>
      {isEdit ? (
        <EditOrgInfo
          data={data}
          onSubmit={onSubmit}
          reviewErrors={reviewErrors}
        />
      ) : (
        <ViewOrgInfo data={data} onEdit={() => setIsEdit(true)} />
      )}
    </Box>
  );
};

export default OrgInfo;
