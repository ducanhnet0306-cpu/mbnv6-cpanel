import { useEffect, useState } from 'react';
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
  CardHeader
} from '@mui/material';
import { Add, Remove } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation,
  SelectFilter,
  ComboBox
} from 'components/common';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { cityAction, wardAction } from 'redux/actions';
import Head from 'next/head';

const defaultLimit = 100;
const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

const statusFilter = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Đã ánh xạ' },
  { value: 2, label: 'Chưa ánh xạ' },
  { value: 3, label: 'Có ánh xạ' }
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
      if (params.id) {
        fetchMigrateWardById(params.id);
      }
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
    return id;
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

  const generateWardCode = cityId => {
    try {
      // Lấy thông tin city để lấy code
      const selectedCity = citiesV2?.find(city => city.id === cityId);
      if (!selectedCity || !selectedCity.code) return '';
      const cityCode = selectedCity.code;

      // Tìm tất cả các phường/xã thuộc tỉnh/thành này
      const wardsInCity =
        citiesV2?.filter(
          item =>
            item.parent_id === cityId &&
            item.ward_code &&
            item.ward_code.startsWith(cityCode + '00')
        ) || [];

      // Lấy mã phường cao nhất hiện có
      let maxWardNumber = 0;
      wardsInCity.forEach(ward => {
        const wardCode = ward.ward_code;
        // Kiểm tra format xx00yy
        if (wardCode.length >= 6 && wardCode.startsWith(cityCode + '00')) {
          const wardNumber = parseInt(wardCode.slice(-2)); // Lấy 2 số cuối
          if (!isNaN(wardNumber) && wardNumber > maxWardNumber) {
            maxWardNumber = wardNumber;
          }
        }
      });

      // Tăng lên 1 và đảm bảo không vượt quá 99
      const nextWardNumber = maxWardNumber + 1;
      if (nextWardNumber > 99) {
        toast.error('Đã hết mã phường/xã cho tỉnh/thành này (tối đa 99)');
        return '';
      }
      const wardCode = `${cityCode}00${nextWardNumber
        .toString()
        .padStart(2, '0')}`;
      return wardCode;
    } catch (error) {
      console.error('Tạo mã phường lỗi:', error);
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
  const renderReadonlyInfo = () => {
    if (!migrateWardById) return null;

    return (
      <Box sx={{ mb: 3 }} fullWidth>
        <CardHeader title="Thông tin Phường/Xã mới áp dụng từ 01/07/2025" />
        <CardContent>
          <Grid container spacing={2} columns={16} size={{ xs: 6, lg: 3 }}>
            <Stack
              direction="column"
              width="100%"
              spacing={2}
              sx={{ padding: '0px 16px' }}
            >
              <TextField
                label="Mã"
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
              {migrateWardById.city_name && (
                <TextField
                  label="Tỉnh/Thành"
                  value={migrateWardById.city_name || ''}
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
              )}

              <TextField
                label="Phường/Xã"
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
              <TextField
                label="Danh sách sáp nhập"
                value={migrateWardById.merge_name || ''}
                fullWidth
                multiline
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
                title={migrateWardById.merge_name || ''}
              />
              <Stack direction="row" alignItems="center" spacing={1}>
                <input
                  type="checkbox"
                  id="complete-checkbox"
                  checked={isComplete}
                  onChange={e => handleCompleteChange(e.target.checked)}
                />
                <label
                  htmlFor="complete-checkbox"
                  style={{ cursor: 'pointer' }}
                >
                  Hoàn thành
                </label>
              </Stack>
            </Stack>
          </Grid>
        </CardContent>
      </Box>
    );
  };

  const renderOldWardSection = () => {
    const showAddNewButton =
      (migrateWardById?.ward_id === 0 || !migrateWardById?.ward_id) &&
      !isWardCreated;

    return (
      <Box sx={{ mb: 3 }} fullWidth>
        <CardHeader title="Thông tin ánh xạ Phường/Xã cho hệ thống MBN" />
        <CardContent sx={{ padding: ' 0px 16px 16px' }}>
          <Typography variant="h6" gutterBottom>
            Phường/Xã mới:
          </Typography>
          <Stack alignItems="center" direction="row" gap={2} flexWrap="wrap">
            <TextField
              label="Mã phường"
              size="small"
              fullWidth
              value={wardIdInput}
              onChange={e => onWardIdChange(e.target.value)}
              InputProps={{
                readOnly: true,
                sx: {
                  backgroundColor: '#f5f5f5',
                  color: '#666'
                }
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
            <TextField
              label="Tên phường"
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
            {showAddNewButton && (
              <CustomButton
                content="Thêm mới"
                onClick={() => setOpenAddWardModal(true)}
                theme="buttonCreateSm"
              />
            )}
          </Stack>
        </CardContent>
        <CardHeader title="Danh sách Phường/Xã cũ sáp nhập" />
        {getWardById?.id == 0 || !isWardCreated ? (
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
        )}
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

  const renderAddWardModal = () => {
    const [newWardData, setNewWardData] = useState({
      city_id: migrateWardById?.city_id || 0,
      name: migrateWardById?.name || '',
      code: '',
      code_url: ''
    });
    const [isCodeAutoGenerated, setIsCodeAutoGenerated] = useState(false);

    useEffect(() => {
      if (openAddWardModal) {
        const generatedCode = generateWardCode(migrateWardById?.city_id || 0);
        setNewWardData({
          city_id: migrateWardById?.city_id || 0,
          name: migrateWardById?.name || '',
          code: generatedCode,
          code_url: ''
        });
        setIsCodeAutoGenerated(true);
      }
    }, [openAddWardModal, migrateWardById]);

    const handleInputChange = (field, value) => {
      setNewWardData(prev => ({
        ...prev,
        [field]: value
      }));

      if (field === 'city_id' && isCodeAutoGenerated) {
        const generatedCode = generateWardCode(value);
        setNewWardData(prev => ({
          ...prev,
          code: generatedCode
        }));
      }

      if (field === 'code') {
        setIsCodeAutoGenerated(false);
      }
    };

    const validateWardCode = (code, cityId) => {
      if (!code || !cityId) return false;

      const selectedCity = citiesV2?.find(city => city.id === cityId);
      if (!selectedCity) return false;

      const expectedPrefix = selectedCity.code + '00';
      if (!code.startsWith(expectedPrefix)) return false;

      const wardNumber = parseInt(code.slice(-2));
      return !isNaN(wardNumber) && wardNumber >= 1 && wardNumber <= 99;
    };

    const handleCreateWard = () => {
      if (!newWardData.city_id || newWardData.city_id === 0) {
        toast.error('Vui lòng chọn Tỉnh/Thành');
        return;
      }
      if (!newWardData.name?.trim()) {
        toast.error('Vui lòng nhập tên phường');
        return;
      }

      let wardCode = newWardData.code?.trim();
      if (!wardCode) {
        wardCode = generateWardCode(newWardData.city_id);
        if (!wardCode) {
          toast.error('Không thể tạo mã phường/xã');
          return;
        }
      } else {
        // Validate mã code nếu người dùng nhập thủ công
        if (!validateWardCode(wardCode, newWardData.city_id)) {
          toast.error(
            'Mã code không đúng định dạng hoặc không phù hợp với tỉnh/thành đã chọn'
          );
          return;
        }

        // Kiểm tra trùng lặp
        const existingWard = citiesV2?.find(ward => ward.code === wardCode);
        if (existingWard) {
          toast.error('Mã code đã tồn tại, vui lòng chọn mã khác');
          return;
        }
      }

      const wardDataToCreate = {
        city_id: newWardData.city_id,
        name: newWardData.name.trim(),
        code: wardCode,
        code_url: newWardData.code_url?.trim(),
        iso_code: wardCode,
        postal_code: wardCode,
        enabled: true,
        sort: 0
      };

      createNewWard(wardDataToCreate);
    };

    const cityOptionsFromV2 = citiesV2
      ? citiesV2.filter(city => city.parent_id === 0)
      : [];

    return (
      <Dialog
        open={openAddWardModal}
        onClose={() => setOpenAddWardModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Thêm mới Phường/Xã</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <ComboBox
                labelAttribute="name"
                valueAttribute="id"
                options={cityOptionsFromV2}
                label="Tỉnh/Thành"
                isOptionEqualToValue={(option, value) => option.id === value}
                onChange={value => handleInputChange('city_id', value)}
                value={newWardData.city_id}
                size="small"
                fullWidth
                inputProps={{ required: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Tên phường"
                value={newWardData.name}
                onChange={e => handleInputChange('name', e.target.value)}
                fullWidth
                size="small"
                required
                placeholder="Nhập tên Phường/Xã"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Mã phường"
                value={newWardData.code}
                onChange={e => handleInputChange('code', e.target.value)}
                fullWidth
                size="small"
                placeholder="Nhập mã Phường/Xã"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Code URL"
                value={newWardData.code_url}
                onChange={e => handleInputChange('code_url', e.target.value)}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <CustomButton
            content="Hủy"
            onClick={() => setOpenAddWardModal(false)}
          />
          <CustomButton
            content="Tạo mới"
            onClick={handleCreateWard}
            theme="buttonCreateSm"
          />
        </DialogActions>
      </Dialog>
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
            options={[
              { label: 'Quản lý phường xã mới', uri: '/migrate-wards' },
              { label: 'Ánh xạ phường xã' }
            ]}
          />
        }
      >
        <BackdropLoading loading={getLoading()} />
        {migrateWardById && (
          <>
            {renderReadonlyInfo()}
            {renderOldWardSection()}
          </>
        )}
        {renderAddWardModal()}
      </Page>
      <Confirmation
        title="Kiểm tra hoàn tất ánh xạ"
        content={
          <div>
            <div style={{ marginBottom: '12px' }}>
              <Typography component="span" sx={{ fontWeight: 'bold' }}>
                Phường/Xã mới:
              </Typography>{' '}
              {migrateWardById?.name || 'N/A'}
            </div>
            <div>
              <Typography component="span" sx={{ fontWeight: 'bold' }}>
                Danh sách Phường/Xã cũ sáp nhập:
              </Typography>
              <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                {migrateWardById?.merge_name}
              </ul>
            </div>
          </div>
        }
        open={openCompleteConfirmation}
        onConfirm={onConfirmComplete}
        onCancel={onCancelComplete}
        okTitle="Hoàn tất"
        cancelTitle="Đóng"
      />
    </>
  );
};

export default MigrateWardMapping;
