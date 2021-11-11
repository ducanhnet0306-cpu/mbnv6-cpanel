import {
  Box,
  Button,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import CustomSnackbar from '../../components/common/snackbar';
import { DataGrid } from '@mui/x-data-grid';
import { functionAction } from '../../redux/actions';
import globalStyles from '../../styles/global.module.scss';
import styles from './chuc-nang.module.scss';
import { useRouter } from 'next/router';

const Function = () => {
  const dispatch = useDispatch();

  const router = useRouter();

  const [isActive, setIsActive] = useState('');

  const [input, setInput] = useState({offset: 0, limit: 20, keyword: ''})

  const functions = useSelector((state) => state.func);

  const getFunctions = ({ offset, limit, keyword }) => {
    dispatch(functionAction.getFunctions.request({ offset, limit, keyword }))
  }
  
  const cleanMessage = () => {
    (dispatch(functionAction.cleanMessage()))
  };

  useEffect(() => {
    if (Object.getOwnPropertyNames(router.query).length > 0 && functions && functions.isFirstLoad) {
      const params = {
        offset: parseInt(router.query.offset) || 0,
        limit: parseInt(router.query.limit) || 20,
        keyword: router.query.keyword || ""
      }
      getFunctions({...params});
      setInput(params);
    }
  }, [router.query])

  // functions
  const handleChange = (value) => (event) => {
    setInput({ ...input, [value]: event.target.value });
  }
  const handleIsActiveChange = (event) => {
    dispatch(functionAction.filterIsActive({ is_active: event.target.value }))
    setIsActive(event.target.value)
  }

  const handlePost = (e) => {
    e.preventDefault();
    const _input = { ...input }

    if (_input.keyword != '') {
      _input.offset = 0;
    }

    router.push({
      query: { ..._input }
    })

    cleanMessage();
    getFunctions({ ..._input })
  }

  const handleDelete = (e) => {
    e.preventDefault();
    dispatch(functionAction.deleteFunctionById.request({ id: e.target.id }))
  }

  const handlePageChange = (e, value) => {
    const newInput = { ...input, offset: (value - 1) * input.limit }
    setInput(newInput)
    router.push({
      query: { ...newInput }
    })
    getFunctions(newInput)
  }

  // render
  const renderButton = (params) => {
    const { id, total_roles } = params.row;
    return <>
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="warning"
          size="medium"
          className={styles.filterButton}
          onClick={(e) => { e.preventDefault(); alert('Sửa ' + `${params.row.id}`) }}
        >
          {"Sửa"}
        </Button>

        <Button
          variant="contained"
          color="error"
          size="medium"
          className={styles.filterButton}
          onClick={handleDelete}
          disabled={total_roles !== 0}
          id={id}
        >
          {"Xoá"}
        </Button>

        <Button
          variant="contained"
          color="info"
          size="medium"
          className={styles.filterButton}
          onClick={(e) => { e.preventDefault(); console.log('Vai trò: click ' + params.row.is_active) }}
        >
          {"Danh sách vai trò"}
        </Button>
      </Stack>
    </>
  }

  const renderIsActive = (params) => {
    return (params.row.is_active ? < CheckIcon fontSize="large" color="success" /> : <CloseIcon fontSize="large" color="error" />)
  }

  const columns = [
    { field: 'index', align: 'center', headerName: 'STT', headerAlign: 'center', type: 'number', minWidth: 50, hideSortIcons: true, sortable: false },
    { field: 'code', headerName: 'Mã', headerAlign: 'center', width: 200, hideSortIcons: true, sortable: false },
    { field: 'name', headerName: 'Tên', headerAlign: 'center', width: 200, hideSortIcons: true, sortable: false },
    { field: 'description', headerName: 'Diễn giải', headerAlign: 'center', width: 350, hideSortIcons: true, sortable: false },
    {
      field: 'is_active', align: 'center', headerName: 'Trạng thái', headerAlign: 'center', width: 150, hideSortIcons: true, sortable: false,
      renderCell: renderIsActive,
    },
    { field: 'total_roles', align: 'left', headerName: 'Số vai trò', headerAlign: 'center', type: 'number', width: 100, hideSortIcons: true, sortable: false },
    {
      field: '', headerClassName: {}, width: 400, hideSortIcons: true, sortable: false,
      renderCell: renderButton
    }
  ]
  const { items, page, pageCount, limit, message, open } = functions;

  const showGrid = items.length > 0;

  return <div className={styles.body}>
    <Stack direction="row" spacing={2}>
      <TextField
        id="keyword"
        variant="outlined"
        label="Từ khoá"
        color="primary"
        type="search"
        value={input?.keyword || ""}
        placeholder="Nhập từ khoá để tìm kiếm"
        onChange={handleChange("keyword")}
      />
      <Button
        color="info"
        variant="contained"
        className={styles.filterButton}
        onClick={handlePost}
        id="abc"
      >Hiển thị</Button>

      <FormControl style={{ width: 150 }}>
        <InputLabel id="is-active-label" variant="outlined">Active</InputLabel>
        <Select
          labelId="is-active-label"
          id="is-active"
          label="Active"
          variant="outlined"
          value={isActive}
          onChange={handleIsActiveChange}
        >
          <MenuItem value={""}> Không chọn </MenuItem>
          <MenuItem value={"true"}>Đang sử dụng</MenuItem>
          <MenuItem value={"false"}>Không sử dụng</MenuItem>
        </Select>
      </FormControl>
      <Button
        color="primary"
        style={{marginLeft: 80}}
        variant="contained"
        className={styles.filterButton}
        onClick={(e) => { e.preventDefault(); console.log(router.query, input, functions) }}
        id="abc"
      >Thêm mới</Button>
    </Stack>

    <Box className={globalStyles.dataGridWrapper}>
      <div style={{ height: 2 }}>
        {functions.loading &&
          <Box>
            <LinearProgress />
          </Box>
        }
      </div>
      {showGrid &&
        <DataGrid
          className={globalStyles.dataGrid}

          pageSize={limit}
          columns={columns}
          rows={items}
          hideFooterPagination
          disableColumnMenu
          disableColumnFilter
          disableColumnSelector
          hideFooter
          hideFooterSelectedRowCount
        />
      }
      {showGrid &&
        <Pagination
          className={globalStyles.pagination}
          page={page}
          count={pageCount}
          siblingCount={2}
          boundaryCount={0}
          onChange={handlePageChange}
          color="primary"
          showFirstButton
          showLastButton
          size="medium"
        />
      }
    </Box>

    {functions && functions.message &&
      <CustomSnackbar
        id={message.type}
        open={open}
        handleClose={() => cleanMessage}
        color={message.type}
        content={message.content}
      />

    }
  </div>
}

export default Function;

