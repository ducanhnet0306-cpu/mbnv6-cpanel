import { TablePagination } from '@mui/material';
import { PaginationWrapper } from './styles';

export const Paginator = props => {
  const { page, pageCount, limit, onChange, hasNext } = props;
  switch (props.mode) {
    case 'normal':
      return (
        <PaginationWrapper
          boundaryCount={0}
          color="primary"
          count={pageCount}
          onChange={onChange}
          page={page}
          showFirstButton
          showLastButton
          siblingCount={2}
          size="medium"
        />
      );

    case 'unlimited':
      return (
        <TablePagination
          component="div" // div vì nằm ngoài table.
          labelRowsPerPage="" // Chưa chọn limit.
          labelDisplayedRows={({ from, to }) => `Hiển thị ${from} - ${to}`}
          rowsPerPageOptions={[-1]} // Hiện tại chưa cho chọn limit.
          rowsPerPage={limit}
          page={page} // zero-based index (Bắt đầu từ 0).
          count={-1}
          backIconButtonProps={{
            title: 'Trang trước'
          }}
          nextIconButtonProps={{
            disabled: !hasNext,
            title: 'Trang sau'
          }}
          onPageChange={onChange}
        />
      );

    case 'none':
      return <></>;

    default:
      return <></>;
  }
};
