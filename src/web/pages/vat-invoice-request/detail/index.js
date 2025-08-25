import { useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Typography,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  TextField,
  Grid,
  CardContent,
  CardHeader,
  Button
} from '@mui/material';
import { Add, Remove } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation,
  SelectFilter,
  ComboBox,
  Textarea
} from 'components/common';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { cityAction, wardAction } from 'redux/actions';
import Head from 'next/head';
import Asterisk from 'components/common/asterisk';

const defaultLimit = 20;
const defaultSx = { background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', background: 'white' };

const statusFilter = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Đã ánh xạ' },
  { value: 2, label: 'Chưa ánh xạ' },
  { value: 3, label: 'Có ánh xạ' }
];

const processStatusesUpdate = [
  { label: 'Xác nhận', value: 1 },
  { label: 'Từ chối', value: 2 },
  { label: 'Đã xuất hóa đơn', value: 3 },
  { label: 'Đã xuất hóa đơn nháp', value: 4 }
];

const defaultValues = {
  status: 0,
  city_id: 0,
  district_id: 0,
  keyword: '',
  offset: 0,
  limit: defaultLimit
};

let cities = [];

const MigrateWardMapping = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    migrateWardById,
    wardById,
    getWardMerges,
    getTotalWardMerges,
    modifyWard,
    mappingWardMerges,
    updateMigrateWardCompleted
  } = useSelector(state => state.ward);

  const {
    citiesConfig: { citiesConfigs },
    citiesV2
  } = useSelector(state => state.city);

  const [getWardById, setGetWardById] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [wardIdInput, setWardIdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [openAddWardModal, setOpenAddWardModal] = useState(false);
  const [isWardCreated, setIsWardCreated] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [openCompleteConfirmation, setOpenCompleteConfirmation] =
    useState(false);
  const [processStatusUpdate, setProcessStatusUpdate] = useState();

  const { setValue, getValues, watch, reset } = useForm({
    defaultValues
  });

  // clear message
  useEffect(() => {
    return () => dispatch(wardAction.clearAllModifyWard());
  }, []);

  useEffect(() => {
    return () => dispatch(wardAction.clearAllMappingWardMerges());
  }, []);

  useEffect(() => {
    return () => dispatch(wardAction.clearGetList());
  }, []);

  useEffect(() => {
    return () => dispatch(wardAction.clearGetMigrateWard());
  }, []);

  useEffect(() => {
    return () => dispatch(wardAction.clearUpdateMigrateWardCompleted());
  }, []);

  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);

  useEffect(() => {
    dispatch(cityAction.getCitiesV2.request());
  }, []);

  useEffect(() => {
    if (citiesConfigs) {
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });

      // Thêm option "Tất cả" vào đầu danh sách
      cities.unshift({ id: 0, name: 'Tất cả' });

      let defaultCityId = 0;
      let defaultDistrictId = 0;
      let urlParams = defaultValues; // Sử dụng defaultValues làm base

      if (location.hash) {
        const data = parse(location.hash, { parseNumbers: true });
        urlParams = { ...defaultValues, ...data }; // Merge với defaultValues
        defaultCityId = urlParams.city_id || 0;
        defaultDistrictId = urlParams.district_id || 0;

        // Reset form với data từ URL nhưng đảm bảo có defaultValues
        reset(urlParams);
      } else {
        // Nếu không có hash, reset về defaultValues
        reset(defaultValues);
      }

      setValue('city_id', defaultCityId);
      setValue('district_id', defaultDistrictId);
      // Đảm bảo status luôn có giá trị mặc định
      setValue(
        'status',
        urlParams.status !== undefined ? urlParams.status : defaultValues.status
      );

      // Lấy danh sách Quận/Huyện nếu có city_id
      if (defaultCityId > 0) {
        const districts = [];
        const districtIds = citiesConfigs[defaultCityId]?.childs || [];
        districtIds.forEach(districtId => {
          districts.push(citiesConfigs[districtId]);
        });
        districts.unshift({ id: 0, name: 'Tất cả' });
        setDistricts(districts);
      } else {
        setDistricts([{ id: 0, name: 'Tất cả' }]);
      }
    }
  }, [citiesConfigs]);

  // Load data từ URL hash hoặc query khi component mount
  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      //   if (params.id) {
      //     fetchMigrateWardById(params.id);
      //   }
    }
  }, []);

  // Load ward merges khi đã có migrateWardById
  useEffect(() => {
    let params = defaultValues;
    if (
      location.hash &&
      migrateWardById?.city_id > 0 &&
      migrateWardById?.ward_id > 0
    ) {
      let cityId = migrateWardById?.city_id;
      if (cityId > 0) {
        const districtIds = citiesConfigs?.[cityId]?.childs || [];
        let districts = [];
        districtIds.forEach(districtId => {
          districts.push(citiesConfigs?.[districtId]);
        });
        districts.unshift({ id: 0, name: 'Tất cả' });
        setValue('district_id', 0);
        setDistricts(districts);
      } else {
        setDistricts([{ id: 0, name: 'Tất cả' }]);
        setValue('district_id', 0);
      }
      params = { ...defaultValues, city_id: cityId };
      reset(params);
      onGetWardMerges(params, params.offset || 0, defaultLimit);
    }
  }, [migrateWardById?.city_id > 0]);

  // Auto-load ward info khi có migrateWardById.ward_id
  useEffect(() => {
    if (migrateWardById.ward_id > 0) {
      setWardIdInput(migrateWardById.ward_id.toString());
      fetchWardById(migrateWardById.ward_id);
      setIsWardCreated(true);
    }
  }, [migrateWardById?.ward_id]);

  useEffect(() => {
    if (wardById) {
      setGetWardById(wardById);
    }
  }, [wardById]);

  useEffect(() => {
    const { type, content } = getWardMerges.message;
    if (content) {
      toast(content, { type });
    }
  }, [getWardMerges.message]);

  useEffect(() => {
    if (modifyWard) {
      const { type, content } = modifyWard.message;
      if (content) {
        toast(content, { type });
        if (type === 'success') {
          // Lấy ID từ response và set vào input "Mã phường cũ"
          const newWardId = modifyWard?.id;
          if (newWardId) {
            setWardIdInput(newWardId.toString());
            // Tự động load thông tin phường vừa tạo
            fetchWardById(newWardId);
            setIsWardCreated(true);

            let cityId = migrateWardById?.city_id;
            if (cityId > 0) {
              const districtIds = citiesConfigs?.[cityId]?.childs || [];
              let districts = [];
              districtIds.forEach(districtId => {
                districts.push(citiesConfigs?.[districtId]);
              });
              districts.unshift({ id: 0, name: 'Tất cả' });
              setValue('district_id', 0);
              setDistricts(districts);
            } else {
              setDistricts([{ id: 0, name: 'Tất cả' }]);
              setValue('district_id', 0);
            }

            var params = {
              ...defaultValues,
              city_id: cityId,
              merge_id: newWardId
            };
            reset(params);
            onGetWardMerges(params, 0, defaultLimit, false);
          }
          setOpenAddWardModal(false);
        }
      }
    }
  }, [modifyWard.loading]);

  useEffect(() => {
    if (mappingWardMerges) {
      const { type, content } = mappingWardMerges.message;
      if (content) {
        toast(content, { type });
        if (type === 'success') {
          // Reload danh sách sau khi thêm/xóa ánh xạ
          onSubmit(getValues());
        }
      }
    }
  }, [mappingWardMerges.loading]);

  useEffect(() => {
    if (migrateWardById) {
      let isCompleted = migrateWardById.status == 1 ? true : false;
      setIsComplete(isCompleted || false);
    }
  }, [migrateWardById]);

  useEffect(() => {
    if (updateMigrateWardCompleted.message.content) {
      const { content, type } = updateMigrateWardCompleted.message;
      const onClose = () =>
        dispatch(wardAction.clearUpdateMigrateWardCompleted());
      toast(content, { type, onClose });
    }
  }, [updateMigrateWardCompleted.message]);

  // ============== API CALLS ==============
  const fetchMigrateWardById = wardId => {
    setLoading(true);
    try {
      dispatch(wardAction.getMigrateWardById.request({ id: wardId }));
    } catch (error) {
      toast.error('Lỗi khi tải thông tin Phường/Xã');
    } finally {
      setLoading(false);
    }
  };

  const fetchWardById = wardId => {
    const wardIdString = String(wardId || '').trim();
    if (!wardIdString) {
      setGetWardById(null);
      return;
    }

    try {
      setGetWardById(null);
      dispatch(wardAction.getWard.request({ id: wardIdString }));
    } catch (error) {
      setGetWardById(null);
      toast.error('Lỗi khi tải thông tin Phường/Xã cũ');
    }
  };

  const onGetWardMerges = (
    values,
    offset = 0,
    limit = defaultLimit,
    isPageChange
  ) => {
    const currentId = getCurrentId();
    if (!currentId) return;

    const requestBody = {
      merge_id: migrateWardById?.ward_id || getWardById?.id,
      ...values,
      keyword: values.keyword?.trim() || '',
      city_id: values.city_id || 0,
      district_id: values.district_id || 0,
      offset: +offset,
      limit
    };

    dispatch(wardAction.getWardMerges.request(requestBody));
    if (!isPageChange) {
      dispatch(wardAction.getTotalWardMerges.request(requestBody));
    }
  };

  const addWardMapping = (oldWardId, newWardId, cityId) => {
    const requestBody = {
      id: oldWardId,
      city_id: cityId,
      merge_id: newWardId
    };
    dispatch(wardAction.mappingWardMerges.request(requestBody));
  };

  const removeWardMapping = oldWardId => {
    const requestBody = {
      id: oldWardId,
      merge_id: 0
    };
    dispatch(wardAction.mappingWardMerges.request(requestBody));
  };

  const createNewWard = wardData => {
    try {
      dispatch(
        wardAction.addWard.request({
          ...wardData,
          district_id: 1,
          migrate_ward_id: getCurrentId()
        })
      );
    } catch (error) {
      toast.error('Lỗi khi tạo Phường/Xã mới');
    }
  };

  const updateCompleteStatus = async isComplete => {
    const currentId = getCurrentId();
    if (!currentId) return;
    dispatch(
      wardAction.updateMigrateWardCompleted.request({
        id: currentId,
        is_completed: isComplete
      })
    );
    await new Promise(resolve => setTimeout(resolve, 1000));
    fetchMigrateWardById(currentId);
  };

  // ============== EVENT HANDLERS ==============
  const onPageChange = page => {
    let offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    onGetWardMerges(getValues(), offset, defaultLimit, true);
  };

  const onSubmit = values => {
    setValue('offset', 0);
    onGetWardMerges(values, 0, defaultLimit, false);
  };

  const getCurrentId = () => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      return params.id;
    }
    return 1;
  };

  const onWardIdChange = wardId => {
    setWardIdInput(wardId);
    clearTimeout(window.wardIdTimeout);
    window.wardIdTimeout = setTimeout(() => {
      fetchWardById(wardId);
    }, 500);
  };

  const onAddMapping = wardItem => {
    if (getWardById?.id === 0) {
      toast.error('Vui lòng chọn hoặc thêm mới Phường/Xã cũ');
      return;
    }

    addWardMapping(
      wardItem.id,
      migrateWardById?.ward_id || getWardById?.id,
      wardItem.city_id
    );
  };

  const onRemoveMapping = wardItem => {
    removeWardMapping(wardItem.id);
  };

  const generateWardCode = () => {
    try {
      const wardMaxCode = migrateWardById?.ward_max_code || '';

      // Lấy 2 số cuối từ wardMaxCode
      let currentWardNumber = 0;
      if (wardMaxCode && wardMaxCode.length >= 2) {
        currentWardNumber = parseInt(wardMaxCode.slice(-2)) || 0;
      }

      // Kiểm tra nếu 2 số cuối > 99 thì không tăng
      if (currentWardNumber >= 99) {
        toast.error('Đã hết mã phường/xã cho tỉnh/thành này (tối đa 99)');
        return '';
      }

      // Tăng lên 1
      const nextWardNumber = currentWardNumber + 1;

      // Lấy 4 số đầu từ wardMaxCode (ví dụ: 3600 từ 360001)
      const prefixCode = wardMaxCode.length >= 6 ? wardMaxCode.slice(0, 4) : '';

      // Tạo mã mới với format xxxx + 2 số cuối
      const wardCode = `${prefixCode}${nextWardNumber
        .toString()
        .padStart(2, '0')}`;

      return wardCode;
    } catch (error) {
      toast.error('Lỗi khi tạo mã phường/xã');
      return '';
    }
  };

  const onCityChange = cityId => {
    setValue('city_id', cityId);
    if (cityId > 0) {
      const districtIds = citiesConfigs[cityId]?.childs || [];
      let districts = [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      districts.unshift({ id: 0, name: 'Tất cả' });
      setValue('district_id', 0);
      setDistricts(districts);
    } else {
      setDistricts([{ id: 0, name: 'Tất cả' }]);
      setValue('district_id', 0);
    }
  };

  const getLoading = () => {
    return (
      getWardMerges.loading ||
      loading ||
      modifyWard.loading ||
      mappingWardMerges.loading
    );
  };

  const handleCompleteChange = checked => {
    if (getWardById?.id === 0) {
      toast.error('Vui lòng thêm Phường/Xã mới trước khi thao tác Hoàn thành');
      return;
    }
    if (checked) {
      setOpenCompleteConfirmation(true);
    } else {
      setIsComplete(checked);
      updateCompleteStatus(checked);
    }
  };

  const onConfirmComplete = () => {
    setIsComplete(true);
    updateCompleteStatus(true);
    setOpenCompleteConfirmation(false);
  };

  const onCancelComplete = () => {
    setOpenCompleteConfirmation(false);
  };

  // ============== RENDER FUNCTIONS ==============
  const renderAccountInfor = () => {
    if (!migrateWardById) return null;

    return (
      <Box sx={{ mb: 3 }} width="60%" align="left">
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Thông tin tài khoản
            </Typography>
          }
        />
        <CardContent>
          <Grid container spacing={2} columns={16} size={{ xs: 6, lg: 3 }}>
            <Stack
              direction="column"
              width="100%"
              spacing={2}
              sx={{ padding: '0px 16px' }}
            >
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{ fontWeight: 'bold' }}
              >
                Mã tài khoản:
              </Typography>
              <TextField
                label=""
                value={getCurrentId() || ''}
                fullWidth
                size="small"
                InputProps={{
                  readOnly: true,
                  sx: { backgroundColor: '#f5f5f5', color: '#666' }
                }}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }}
              />
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{ fontWeight: 'bold' }}
              >
                Số điện thoại:
              </Typography>
              <TextField
                label=""
                value={migrateWardById.name || ''}
                fullWidth
                size="small"
                InputProps={{
                  readOnly: true,
                  sx: { backgroundColor: '#f5f5f5', color: '#666' }
                }}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }}
              />
            </Stack>
          </Grid>
        </CardContent>
      </Box>
    );
  };

  const renderRequestInvoiceInfor = () => {
    const showAddNewButton =
      (migrateWardById?.ward_id === 0 || !migrateWardById?.ward_id) &&
      !isWardCreated;

    return (
      <Box sx={{ mb: 3 }} width="60%" align="left">
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Thông tin yêu cầu xuất hóa đơn
            </Typography>
          }
        />
        <CardContent sx={{ padding: ' 0px 16px 16px' }}>
          <Stack
            alignItems="flex-start"
            direction="column"
            gap={1}
            flexWrap="wrap"
          >
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
            >
              Mã số thuế <Asterisk />
            </Typography>
            <TextField
              label=""
              size="small"
              fullWidth
              value={wardIdInput}
              onChange={e => onWardIdChange(e.target.value)}
              InputProps={{
                readOnly: true,
                sx: {
                  backgroundColor: '#FFFFFFFF',
                  color: '#666'
                }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#FFFFFFFF'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
            >
              Tên công ty
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#FFFFFFFF'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
            >
              Địa chỉ công ty
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#FFFFFFFF'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Stack
              direction="row"
              gap={2}
              sx={{
                justifyContent: 'flex-start',
                width: '100%',
                alignItems: 'center'
              }}
            >
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  Tên người mua hàng
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#FFFFFFFF'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  CCCD
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#FFFFFFFF'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
            </Stack>

            <Stack
              direction="row"
              gap={2}
              sx={{
                justifyContent: 'flex-start',
                width: '100%',
                alignItems: 'center'
              }}
            >
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  Email nhận hóa đơn
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#FFFFFFFF'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  Mã số ĐVQHNS
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#FFFFFFFF'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
            </Stack>

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
            >
              Nội dung xuất hóa đơn
            </Typography>
            <TextField
              id="outlined-multiline-static"
              label="Xuất hóa đơn"
              multiline
              rows={6}
              sx={{ width: '100%' }}
            />
            <Stack
              direction="row"
              gap={2}
              sx={{
                justifyContent: 'flex-start',
                width: '100%',
                alignItems: 'center'
              }}
            >
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  Thuế xuất
                  <Asterisk />
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#f5f5f5', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#f5f5f5'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'stretch'
                }}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold', marginBottom: '0px', marginTop: 1 }}
                >
                  Số tiền Thuế
                  <Asterisk />
                </Typography>
                <TextField
                  label=""
                  value={getWardById?.name || ''}
                  size="small"
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { backgroundColor: '#FFFFFFFF', color: '#666' }
                  }}
                  sx={{
                    ...(!isMobile ? defaultSx : defaultMaxSx),
                    ...{
                      '& .MuiInputBase-root': {
                        backgroundColor: '#FFFFFFFF'
                      },
                      '& .MuiInputBase-input': {
                        color: '#666'
                      }
                    }
                  }}
                />
              </Stack>
            </Stack>
            {/* {showAddNewButton && (
                            <CustomButton
                                content="Thêm mới"
                                onClick={() => setOpenAddWardModal(true)}
                                theme="buttonCreateSm"
                            />
                        )} */}
          </Stack>
        </CardContent>
        {/* {getWardById?.id == 0 || !isWardCreated ? (
                    <Typography
                        component="span"
                        sx={{ fontWeight: 'bold', color: 'red', padding: ' 0px 16px 16px' }}
                    >
                        {' '}
                        Cần thêm thông tin Phường/Xã mới trước khi thực hiện sáp nhập
                        Phường/Xã cũ
                    </Typography>
                ) : (
                    renderMergeListSection()
                )} */}
      </Box>
    );
  };

  const renderTransactionInfor = () => {
    // test
    const transactionListDemo = [
      {
        id: 1,
        code: '39284',
        create_date: '08/08/2025',
        amount: 25000000,
        payment_type: 'ZaloPay'
      },
      {
        id: 2,
        code: '10473',
        create_date: '08/08/2025',
        amount: 2000000,
        payment_type: 'Momo'
      },
      {
        id: 3,
        code: '76295',
        create_date: '08/08/2025',
        amount: 55000000,
        payment_type: 'Visa/master card'
      },
      {
        id: 4,
        code: '87345',
        create_date: '08/08/2025',
        amount: 75000000,
        payment_type: 'Chuyển khoản'
      },
      {
        id: 5,
        code: '28490',
        create_date: '08/08/2025',
        amount: 95000000,
        payment_type: 'Momo'
      }
    ];

    const columns = useMemo(() => [
      { label: 'Mã giao dịch', id: 'code', minWidth: 50 },
      {
        label: 'Ngày phát sinh',
        id: 'create_date',
        align: 'left',
        minWidth: 80
      },
      { label: 'Số tiền', id: 'amount', align: 'left', minWidth: 80 },
      {
        label: 'Hình thức thanh toán',
        id: 'payment_type',
        align: 'left',
        minWidth: 80
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'right',
        render: item => {
          return (
            <IconButton aria-label="delete">
              <DeleteIcon />
            </IconButton>
          );
        }
      }
    ]);

    return (
      <Box sx={{ mb: 3 }} width="60%" align="left">
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Thông tin giao dịch
          </Typography>
          <Button variant="text" startIcon={<AddIcon />}>
            Thêm giao dịch
          </Button>
        </Stack>
        <SimpleTable
          columns={columns}
          rows={transactionListDemo}
          // page={curPage}
          // count={pageCount}
          // total={total}
          page={0}
          count={3}
          total={30}
          // onPageChange={pageChangeHandler}
        />
      </Box>
    );
  };

  const renderInvoiceInfor = () => {
    return (
      <Box sx={{ mb: 3 }} width="60%" align="left">
        <CardHeader
          title={
            <Stack>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Thông tin hóa đơn
              </Typography>
              <Chip
                label="Chờ xuất"
                sx={{
                  backgroundColor: '#ECF6FE',
                  color: '#0B74E5'
                }}
              />
            </Stack>
          }
        />
        <CardContent>
          <Stack direction="column" spacing={2} sx={{ padding: '0px 16px' }}>
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Mã hóa đơn
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Mã tra cứu phát hành hóa đơn
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Thời gian phát hành
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Hình thức thanh toán
            </Typography>
            <TextField
              label=""
              value={getWardById?.name || ''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
          </Stack>
        </CardContent>
      </Box>
    );
  };

  const renderMergeListSection = () => {
    const columns = [
      { id: 'index', label: 'STT', minWidth: 50, align: 'center' },
      { label: 'Mã', id: 'id', minWidth: 100 },
      { label: 'Tên', id: 'name', minWidth: 200 },
      { label: 'Quận/Huyện', id: 'district_name', minWidth: 150 },
      { label: 'Tỉnh/Thành', id: 'city_name', minWidth: 150 },
      {
        label: 'Ánh xạ',
        id: 'actions',
        align: 'center',
        minWidth: 120,
        render: item => {
          const isMapped =
            item.parents &&
            item.parents.length > 0 &&
            item.parents.includes(migrateWardById?.ward_id || getWardById?.id);
          if (item.id === getWardById?.id) return <></>;
          return (
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              alignItems="center"
            >
              {isMapped ? (
                <>
                  <CustomButton
                    content="Xóa"
                    size="small"
                    onClick={() => onRemoveMapping(item)}
                    startIcon={<Remove />}
                    sx={{
                      backgroundColor: '#64b5f6',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#42a5f5'
                      },
                      minWidth: 80
                    }}
                  />
                </>
              ) : (
                <>
                  <CustomButton
                    content="Thêm"
                    size="small"
                    onClick={() => onAddMapping(item)}
                    startIcon={<Add />}
                    sx={{
                      backgroundColor: '#1976d2',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#1565c0'
                      },
                      '&:disabled': {
                        backgroundColor: '#e0e0e0',
                        color: '#9e9e9e'
                      },
                      minWidth: 80
                    }}
                  />
                </>
              )}
            </Stack>
          );
        }
      }
    ];

    return (
      <>
        <Stack
          direction="row"
          gap={2}
          flexWrap="wrap"
          sx={{ padding: '0px 16px', marginTop: '10px' }}
        >
          <SelectFilter
            label="Trạng thái"
            value={watch('status')}
            onChange={v => setValue('status', v)}
            dataSource={statusFilter}
            attribute={{ value: 'value', label: 'label' }}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />
          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={cities}
            label="Tỉnh/thành"
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={v => onCityChange(v)}
            value={watch('city_id')}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />
          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={districts}
            label="Quận/huyện"
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={v => setValue('district_id', v)}
            value={watch('district_id')}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />
          <TextField
            label="Phường/Xã"
            value={watch('keyword')}
            onChange={e => setValue('keyword', e.target.value)}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
            onKeyPress={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSubmit(getValues());
              }
            }}
          />
          <CustomButton
            content="Tìm kiếm"
            onClick={() => onSubmit(getValues())}
            theme="buttonSearchSm"
          />
        </Stack>
        <CardContent>
          <SimpleTable
            columns={columns}
            rows={getWardMerges.wardMerges || []}
            total={getTotalWardMerges.total}
            limit={defaultLimit}
            page={1 + Math.floor((watch('offset') || 0) / defaultLimit)}
            count={Math.ceil((getTotalWardMerges.total || 0) / defaultLimit)}
            onPageChange={onPageChange}
          />
        </CardContent>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>Ánh xạ phường xã</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Chi tiết thông tin xuất hóa đơn' }]}
          />
        }
      >
        <BackdropLoading loading={getLoading()} />
        {/* {migrateWardById && ( */}
        <>
          {renderAccountInfor()}
          {renderRequestInvoiceInfor()}
          {renderTransactionInfor()}
          {renderInvoiceInfor()}
        </>
        {/* )} */}
      </Page>
      <Stack
        direction="column"
        sx={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          zIndex: 1000,
          position: 'fixed',
          bottom: 10,
          left: '35%'
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#F2F2F2',
            width: 'fit-content',
            border: '1px solid #ddd',
            borderRadius: '12px',
            padding: '12px 16px'
          }}
        >
          <ComboBox
            options={processStatusesUpdate}
            label="Trạng thái"
            onChange={v => setProcessStatusUpdate(v)}
            value={processStatusUpdate}
            sx={{ width: 200, background: 'white' }}
            size={defaultSize}
          />
          <Button
            variant="contained"
            sx={{
              width: 170,
              backgroundColor: '#D14200',
              '&:hover': {
                backgroundColor: '#BB3C01FF'
              }
            }}
          >
            Lưu
          </Button>
          <Button
            variant="contained"
            sx={{
              width: 100,
              backgroundColor: '#0000001A',
              color: '#212325',
              '&:hover': {
                backgroundColor: '#0000002D' // Giữ nguyên màu khi hover
              }
            }}
          >
            Kế tiếp
          </Button>
        </Stack>
      </Stack>
    </>
  );
};

export default MigrateWardMapping;
