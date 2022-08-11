import { filterAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box } from '@mui/system';
import {
  CircularProgress,
  Backdrop,
  Button,
  Paper,
  TextField,
  Stack,
  Modal,
  Fade
} from '@mui/material';
import { useRouter } from 'next/router';
import { MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';
import { DataTable, renderCheckBox, Title } from 'components/common';
import { parse, stringify } from 'query-string';
import DeleteFilter from './delete';
import SimpleButtonGroup from 'components/common/simple-button-group';
import { MoreVert } from '@mui/icons-material';
import CustomButton from 'components/common/custom-button';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24
};

function Filters() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { filters, loading, message, refesh } = useSelector(
    state => state.filter
  );
  const [keyword, setKeyword] = useState('');
  const [filterId, setFilterId] = useState(0);
  const [open, setOpen] = useState(false);
  const handleOpen = id => {
    setOpen(true);
    setFilterId(id);
  };
  const handleClose = () => {
    setOpen(false);
    setFilterId(0);
  };
  const buttonGroup = id => [
    {
      nameButton: 'Xóa',
      onClick: () => handleOpen(id)
    },
    {
      nameButton: 'Sửa',
      path: {
        pathname: '/filters/update',
        hash: stringify({ id: id })
      },
      isRouter: true
    }
  ];

  const renderActions = cell => {
    const { id } = cell.row.values;
    return (
      <>
        <Stack direction="row" spacing={1}>
          <CustomButton
            width={120}
            content="Thiết lập khoảng giá trị"
            onClick={() =>
              router.push(
                {
                  pathname: '/filters/filter-ranges',
                  hash: stringify({ id })
                },
                undefined,
                { shallow: true }
              )
            }
          />
          <SimpleButtonGroup
            buttonGroup={buttonGroup(id)}
            height={20}
            width={20}
            minWidth={1}
            padding={0}
            borderRadius="50%"
            startIcon={<MoreVert sx={{ color: 'white' }} />}
          />
        </Stack>
      </>
    );
  };
  const columns = [
    {
      Header: 'Stt',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 70
    },
    {
      accessor: 'id'
    },
    {
      Header: 'Mã',
      accessor: 'code',
      width: 70
    },
    {
      Header: 'Tên',
      accessor: 'name',
      width: 70
    },
    {
      Header: 'Nhãn',
      accessor: 'label',
      width: 70
    },
    {
      Header: 'Trường dữ liệu',
      accessor: 'field_name',
      width: 70
    },
    {
      Header: 'Popup',
      accessor: 'popup',
      width: 70,
      Cell: cell => renderCheckBox(cell.value)
    },
    {
      id: 'actions',
      align: 'center',
      Cell: cell => renderActions(cell)
    }
  ];

  useEffect(() => {
    if (location.hash) {
      var params = parse(location.hash, { parseNumbers: true });
      setKeyword(params?.keyword);
      fetchFilters(params);
    }
  }, []);

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
    ) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(filterAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      fetchFilters({ keyword: keyword });
    }
  }, [refesh]);

  const fetchFilters = params => {
    dispatch(filterAction.getFilters.request({ keyword: params.keyword }));
  };

  const onFetchFiltersHandler = () => {
    const params = {
      keyword: keyword
    };
    router.push(
      {
        pathname: '/filters',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    fetchFilters(params);
  };

  const onAddFilterHandler = () => {
    router.push(
      {
        pathname: '/filters/update'
      },
      undefined,
      { shallow: true }
    );
  };

  const onDeleteFilterHandler = () => {
    dispatch(filterAction.deleteFilter.request({ id: filterId }));
    handleClose();
  };

  return (
    <Box m={4}>
      <Title name="Danh sách bộ lọc" />
      <br />
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Paper sx={{ padding: 2 }}>
        <Stack direction="row" spacing={2}>
          <TextField
            label="Từ khóa"
            style={{ width: 500 }}
            placeholder="Nhập từ khóa"
            value={keyword}
            size="small"
            onChange={e => setKeyword(e.target.value)}
          />
          <Button
            color="primary"
            variant="contained"
            onClick={() => onFetchFiltersHandler()}
          >
            Tìm kiếm
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={() => onAddFilterHandler()}
          >
            Thêm mới
          </Button>
        </Stack>
      </Paper>
      <DataTable
        columns={columns}
        items={filters}
        stickyHeader
        mode="none"
        hiddenColumns={['id']}
        onChange={() => 0}
      />
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={handleClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500
        }}
      >
        <Fade in={open}>
          <Box sx={style}>
            <DeleteFilter
              id={filterId}
              onClose={handleClose}
              onClick={() => onDeleteFilterHandler()}
            />
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}
export default Filters;
