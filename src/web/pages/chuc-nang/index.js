import { Alert, Snackbar } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { DataGrid } from '@mui/x-data-grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { func } from '../../redux/actions/function-action';
import styles from './chuc-nang.module.scss';

const Function = () => {
  // globalStates
  const dispatch = useDispatch();
  const getAllFunctions = ({ offset, limit, keyword }) => {
    dispatch(func.getAllFunctions.request({ offset: offset, limit: limit, keyword: keyword }))
  }

  const deleteFunctionById = ({ id }) => {
    dispatch(func.deleteFunctionById.request({ id }))
  }

  const cleanMessage = () => {
    (dispatch(func.cleanMessage()))
  };

  // states.
  const functions = useSelector((state) => state.func);
  const [input, setInput] = useState({
    offset: 0,
    limit: 20,
    keyword: '',
  })


  const [isActive, setIsActive] = useState('');

  const [dataGrid, setDataGrid] = useState({
    items: [],
    offset: 0,
    limit: 0,
    page: 0,
    pageCount: 0,
    total: 0,
  });

  // effects.
  useEffect(() => {
    if (functions) {
      if (functions.error || functions.success) {
        setOpen(true);
      }
      setDataGrid({
        ...functions,
      })
      setIsActive('');
    }
  }, [functions])

  useEffect(() => {
    if (functions.success) {
      getAllFunctions({ offset: input.offset, limit: input.limit, keyword: input.keyword });
    }
  }, [functions.success])

  useEffect(() => {
    handleIsActiveFilter(isActive);
  }, [isActive])

  // functions
  const handleChange = (value) => (event) => {
    setInput({ ...input, [value]: event.target.value });
  }
  const handleValueChange = (event) => {
    setIsActive(event.target.value)
  }

  const handleIsActiveFilter = (state) => {
    switch (state) {
      case '': {
        setDataGrid({ ...functions });
        break;
      }
      case 'true': {
        let _temp = functions.items.filter(item => item.is_active == true);
        setDataGrid({ ...functions, items: [..._temp] });
        break;
      }

      case 'false': {
        let _temp = functions.items.filter(item => item.is_active == false);
        setDataGrid({ ...functions, items: [..._temp] });
        break;
      }

      default: {
        setDataGrid({ ...functions });
        break;
      }
    }
  }

  const post = (event) => {
    event.preventDefault();
    setOpen(false);
    getAllFunctions({ offset: input.offset, limit: input.limit, keyword: input.keyword })
  }

  const deleteFunc = (event, id) => {
    event.preventDefault();
    deleteFunctionById({ id: id });
  }

  const handlePageChange = (event, value) => {
    let _temp = { ...input, offset: (value - 1) * dataGrid.limit }
    setInput(_temp)

    getAllFunctions({ offset: _temp.offset, limit: _temp.limit, keyword: _temp.keyword })
  }

  const handleOnClose = () => {
    cleanMessage();
    setOpen(false);
  }

  // render
  const renderButton = (params) => {
    return <>
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="warning"
          size="small"
          onClick={(e) => { e.preventDefault(); alert('Sửa ' + `${params.row.id}`) }}
        >
          {"Sửa"}
        </Button>

        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={(e) => { deleteFunc(e, params.row.id) }}
          disabled={params.row.total_roles == 0 ? false : true}
        >

          {"Xoá"}
        </Button>

        <Button
          variant="contained"
          color="info"
          size="small"
          onClick={(e) => { e.preventDefault(); console.log('Vai trò: click ' + params.value.id) }}
        >
          {"Danh sách vai trò"}
        </Button>
      </Stack>
    </>
  }

  const renderIsActive = (params) => {
    return (params.getValue(params.id, 'is_active') == true ? <CheckIcon fontSize="large" color="success" /> : <CloseIcon fontSize="large" color="error" />)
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

  //Test SnackBar
  const [open, setOpen] = useState(false);

  return <>
    <Stack direction="row" spacing={3}>
      <TextField
        id="keyword"
        variant="outlined"
        label="Từ khoá"
        color="primary"
        type="search"
        placeholder="Nhập từ khoá để tìm kiếm"
        onChange={handleChange("keyword")}
      />

      <Button
        style={{ height: '3.5rem' }}
        variant='contained'
        onClick={(e) => { setOpen(false); post(e) }}
      >Hiển thị</Button>

      <FormControl style={{ width: 150 }}>
        <InputLabel id="is-active-label" variant="outlined">Active</InputLabel>
        <Select
          labelId="is-active-label"
          id="is-active"
          label="Active"
          variant="outlined"
          value={isActive}
          onChange={handleValueChange}
        >
          <MenuItem value={""}> Không chọn </MenuItem>
          <MenuItem value={"true"}>Đang sử dụng</MenuItem>
          <MenuItem value={"false"}>Không sử dụng</MenuItem>
        </Select>
      </FormControl>
    </Stack>

    <Paper className={styles.dataGridWrapper}>
      <div style={{ height: 2 }}>
        {functions && functions.loading &&
        <Box>
          <LinearProgress />
        </Box>
      }
      </div>
      {dataGrid && dataGrid.items.length > 0 &&
        <DataGrid
          className={styles.dataGrid}
          pageSize={dataGrid.limit}
          columns={columns}
          rows={dataGrid.items}
          hideFooterPagination
          disableColumnMenu
          disableColumnFilter
          disableColumnSelector
          hideFooter
          hideFooterSelectedRowCount
        />
      }
      {dataGrid && dataGrid.items.length > 0 &&
        <Pagination
          className={styles.pagination}
          page={dataGrid.page}
          count={dataGrid.pageCount}  
          siblingCount={2}
          boundaryCount={0}
          onChange={handlePageChange}
          color="primary"
          showFirstButton
          showLastButton
          size="medium"
        />}

    </Paper>

    {functions && functions.error &&
      <Snackbar open={open} autoHideDuration={3000} onClose={handleOnClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleOnClose} severity="error" variant="filled" sx={{ width: '100%' }}>
          {functions.error}
        </Alert>
      </Snackbar>
    }
    {functions && functions.success &&
      <Snackbar open={open} autoHideDuration={3000} onClose={handleOnClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleOnClose} severity="success" variant="filled" sx={{ width: '100%' }}>
          {functions.success}
        </Alert>
      </Snackbar>
    }
  </>
}

export default React.memo(Function);

