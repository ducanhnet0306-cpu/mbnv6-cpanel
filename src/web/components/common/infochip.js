import { Chip } from '@mui/material';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { formatDateTime } from 'utils';

export default function InfoChip({ label, createddate, created_by }) {
  const getUsernameById = useGetUsernameById();

  return (
    <Chip
      label={`
        Người ${label}: ${getUsernameById(created_by)} | 
        Ngày ${label}: ${formatDateTime(createddate)}
        `}
    />
  );
}
