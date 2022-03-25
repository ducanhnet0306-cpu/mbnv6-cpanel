import { parse } from 'query-string';
import {
  Backdrop,
  CircularProgress,
  Stack,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SimpleTable from 'components/common/simpletable';
import { useRouter } from 'next/router';
import { useEffect, useCallback, useState, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { postingFlowFieldAction } from 'redux/actions';

// define hardcode data
const TableFilter_Item = [
  { value: '', label: 'Tất cả' },
  { value: 'classifieds', label: 'Chung' },
  { value: 'properties', label: 'Bất động sản' },
  { value: 'jobs', label: 'Việc làm' },
  { value: 'vehicles', label: 'Ô tô, xe máy' }
];
const StatusFilter_Item = [
  { value: 'true', label: 'Sử dụng' },
  { value: 'false', label: 'Chưa sử dụng' }
];
const GroupFilter_Attribute = { value: 'id', label: 'name' };

// Main
function PostingFlowField() {
  // state
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getPostingFlow,
    getPostingGroup,
    getPostingFlowFields,
    deletePostingFlowField,
    addPostingFlowField
  } = useSelector(x => x.postingFlowField);

  const { result: postingFlow } = getPostingFlow;
  const { result: groupList } = getPostingGroup;
  const { result: postingFlowFiedList } = getPostingFlowFields;

  const currentParamsRef = useRef({ include: 'true' });
  const currentInclude = currentParamsRef.current.include;

  const [input, setInput] = useState({
    table_name: '',
    group_id: '',
    include: 'true'
  });

  // effect

  useEffect(() => {
    const { flow_id } = parse(location.hash, { parseNumbers: true });
    dispatch(postingFlowFieldAction.getPostingFlow.request({ id: flow_id }));
    dispatch(postingFlowFieldAction.getPostingGroup.request());

    return () => dispatch(postingFlowFieldAction.resetState);
  }, [router]);

  // Handle error of getPostingFlow action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getPostingFlow;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getPostingFlow.loading]);

  // Handle error of getPostingFlowFields action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getPostingFlowFields;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getPostingFlowFields.loading]);

  // Handle error of deletePostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deletePostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deletePostingFlowField.loading]);

  // Handle error of addPostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addPostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [addPostingFlowField.loading]);

  // Handle success of deletePostingFlowField action
  useEffect(() => {
    const { result } = deletePostingFlowField;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch({ recall: true });
    }
  }, [deletePostingFlowField.result]);

  // Handle success of addPostingFlowField action
  useEffect(() => {
    const { result } = addPostingFlowField;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch({ recall: true });
    }
  }, [addPostingFlowField.result]);

  // define column of table
  const columns = useMemo(() => {
    if (!groupList) {
      return [];
    }

    function handleUse(item) {
      let text = 'Bạn có chắc sẽ thực hiện hành động sử dụng chứ?';
      if (!confirm(text)) {
        return;
      }
      const newItem = { ...item };
      delete newItem.id;
      newItem.flow_id = postingFlow.id;
      newItem.field_id = item.id;

      dispatch(postingFlowFieldAction.addPostingFlowField.request(newItem));
    }

    function handleDelete(id) {
      let text = 'Bạn có chắc sẽ thực hiện xóa chứ?';
      if (!confirm(text)) {
        return;
      }
      dispatch(postingFlowFieldAction.deletePostingFlowField.request({ id }));
    }

    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 170 },
      { id: 'table_name', label: 'Table', minWidth: 170 },
      { id: 'name', label: 'Name', minWidth: 170 },
      { id: 'label', label: 'Label', minWidth: 100 },
      {
        id: 'group_id',
        label: 'Nhóm',
        minWidth: 170,
        format: id => groupList.find(x => x.id == id)?.name || id
      },
      { id: 'sort', label: 'Sắp xếp', minWidth: 100 },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 170,
        align: 'center',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                color="warning"
                size="small"
                variant="contained"
                onClick={() =>
                  router.push(router.pathname + '/edit#id=' + item.id)
                }
              >
                Sửa
              </Button>
              {currentInclude === 'false' ? (
                <>
                  <Button
                    color="success"
                    size="small"
                    variant="contained"
                    onClick={() => {
                      handleUse(item);
                    }}
                  >
                    Sử dụng
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    color="error"
                    size="small"
                    variant="contained"
                    onClick={() => {
                      handleDelete(item.id);
                    }}
                  >
                    Xóa
                  </Button>
                </>
              )}
            </Stack>
          </>
        )
      }
    ];
  }, [groupList, currentInclude]);

  // function

  function handleChange(type) {
    return v => setInput({ ...input, [type]: v });
  }

  function handleSearch({ recall = false }) {
    if (recall) {
      dispatch(
        postingFlowFieldAction.getPostingFlowFields.request(
          currentParamsRef.current
        )
      );
      return;
    }

    const { table_name, group_id, include } = input;
    let buildParams = { flow_id: postingFlow.id, include };
    if (table_name) {
      buildParams.table_name = table_name;
    }
    if (group_id) {
      buildParams.group_id = +group_id;
    }
    currentParamsRef.current = { ...buildParams };
    dispatch(postingFlowFieldAction.getPostingFlowFields.request(buildParams));
  }

  // Nothing when flow is not exists
  if (!postingFlow) {
    return '';
  }

  // Loading initial
  if (getPostingGroup.loading || !groupList) {
    return (
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
        open
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  return (
    <Stack sx={{ mt: 2, overflow: 'hidden' }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => router.back()}
        >
          Quay lại
        </Button>
        <h1>{postingFlow.name} - Trường dữ liệu</h1>
      </Stack>
      <br />

      {/* Filter */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <SelectFilter
          dataSource={TableFilter_Item}
          label="Lựa chọn bảng"
          onChange={handleChange('table_name')}
          value={input.table_name}
        />

        <SelectFilter
          dataSource={StatusFilter_Item}
          label="Trạng thái"
          onChange={handleChange('include')}
          value={input.include}
        />

        <SelectFilter
          dataSource={groupList}
          label="Nhóm"
          onChange={handleChange('group_id')}
          value={input.group_id}
          attribute={GroupFilter_Attribute}
        />

        <Button sx={{ m: 1 }} variant="contained" onClick={handleSearch}>
          Tìm kiếm
        </Button>
      </Stack>

      {/* Table */}
      <Stack sx={{ overflow: 'auto' }}>
        <SimpleTable columns={columns} rows={postingFlowFiedList} />
      </Stack>
    </Stack>
  );
}

function SelectFilter({ onChange, value, label, dataSource, attribute }) {
  let mapField = {};
  if (attribute) {
    mapField = { ...attribute };
  } else {
    mapField.value = 'value';
    mapField.label = 'label';
  }

  const handleChange = useCallback(
    event => {
      if (onChange) {
        onChange(event.target.value);
      }
    },
    [onChange]
  );

  return (
    <Stack flex="1" flexBasis="20%">
      <FormControl sx={{ m: 1 }}>
        <InputLabel>{label}</InputLabel>
        <Select value={value} label={label} onChange={handleChange}>
          {dataSource.map(x => (
            <MenuItem key={x[mapField.value]} value={x[mapField.value]}>
              {x[mapField.label]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );
}

export default PostingFlowField;
