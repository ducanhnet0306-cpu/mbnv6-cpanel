import {
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  OutlinedInput,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  SelectFilter,
  SimpleTable,
  UploadExcel
} from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useFieldArray } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  MSG_TYPES,
  downloadBase64File,
  FileType,
  TemplateFileType,
  CellTypes
} from 'utils';
import DownloadIcon from '@mui/icons-material/Download';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import AddIcon from '@mui/icons-material/Add';
import TextLink from 'components/text-link';
import { textlinkServices } from 'services';
import ClearIcon from '@mui/icons-material/Clear';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch, useSelector } from 'react-redux';
import { templateAction } from 'redux/actions';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const addMultipleTextlinksTemplateId = 87;
const defaultSx = { width: 200, background: 'white' };
const defaultTextLink = [{ id: 0, title: 'Tất cả' }];
const defaultSxButton = {
  textTransform: 'none',
  fontSize: '14px',
  fontWeight: 700,
  lineHeight: '20px',
  width: '160px',
  height: '40px',
  borderRadius: '8px'
};
const defaultSxTextfield = {
  borderRadius: '0px',
  '.MuiOutlinedInput-root': {
    borderRadius: 0
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#ECEDEF'
  },
  '&:forcus .MuiOutlinedInput-notchedOutline': {
    '& .MuiOutlinedInput-notchedOutline': {
      border: `0px solid #ECEDEF`
    }
  }
};

const defaultSxPaperDialog = {
  width: '400px',
  borderRadius: '16px',
  gap: '24px',
  padding: '20px 24px'
};

const defaultSxContentDialog = {
  textAlign: 'center',
  width: '100%',
  fontWeight: '400',
  fontSize: '15px'
};

const defaultSxButtonReject = {
  width: '100%',
  background: '#ffffff',
  color: '#000000',
  borderRadius: '8px',
  fontWeight: '700',
  fontSize: '14px',
  borderColor: '#000000'
};

const defaultSxButtonAccept = {
  width: '100%',
  background: '#000000',
  color: '#ffffff',
  borderRadius: '8px',
  fontWeight: '700',
  fontSize: '14px'
};

const defaultSxCloseDialogButton = {
  position: 'absolute',
  right: 8,
  top: 8,
  color: theme => theme.palette.grey[500]
};

const siteId = [
  {
    value: 1,
    label: 'Muaban.net'
  }
];

const categoriesId = [
  {
    value: 1,
    label: 'Tất cả chuyên mục'
  },
  {
    value: 33,
    label: 'Bất động sản'
  }
];

let pageId = [
  {
    value: 1,
    label: 'Trang chủ'
  },
  {
    value: 2,
    label: 'Trang chủ BĐS'
  }
];

const defaultValues = {
  site_id: 1,
  category_id: 1,
  page_id: 1,
  id: 0
};

const schemaAdd = yup.object().shape({
  site_id: yup
    .number()
    .typeError('Bạn chưa chọn Website')
    .required('Bạn chưa chọn Website'),
  category_id: yup
    .number()
    .typeError('Bạn chưa chọn chuyên mục')
    .required('Bạn chưa chọn chuyên mục'),
  page_id: yup
    .number()
    .typeError('Bạn chưa chọn trang')
    .required('Bạn chưa chọn trang'),
  column_list: yup.array().of(
    yup.object().shape({
      title: yup.string().required('Tiêu đề không được trống'),
      data: yup.array().of(
        yup.object().shape(
          {
            keyword: yup
              .string()
              .ensure()
              .when(['url'], {
                is: url => url !== '', // Kiểm tra nếu url có dữ liệu
                then: yup.string().required('Keyword không được trống')
              }),
            url: yup
              .string()
              .ensure()
              .when(['keyword'], {
                is: keyword => keyword !== '', // Kiểm tra nếu keyword có dữ liệu
                then: yup.string().required('URL không được trống')
              })
          },
          [['keyword', 'url']]
        )
      )
    })
  )
});

const schema = yup.object().shape(
  {
    site_id: yup.number().when(['id'], {
      is: id => !id || id === 0,
      then: yup
        .number()
        .min(1, 'Bạn chưa chọn Website')
        .required('Bạn chưa chọn Website')
    }),
    category_id: yup.number().when(['id'], {
      is: id => !id || id === 0,
      then: yup
        .number()
        .min(1, 'Bạn chưa chọn chuyên mục')
        .required('Bạn chưa chọn chuyên mục')
    }),
    page_id: yup.number().when(['id'], {
      is: id => !id || id === 0,
      then: yup
        .number()
        .min(1, 'Bạn chưa chọn trang')
        .required('Bạn chưa chọn trang')
    }),
    id: yup.number()
  },
  [['site_id', 'category_id', 'page_id', 'id']]
);

const TextLinkPage = () => {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [itemsDisplayed, setItemsDisplayed] = useState([]);
  const [page, setPage] = useState(0);
  const [listGroup, setListGroup] = useState([]);
  const [groupSelected, setGroupSelected] = useState();
  const [dataDelete, setDataDelete] = useState();

  const [onSearch, setOnSearch] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [idColumnDelete, setIdColumnDelete] = useState(0);
  const [indexColumnDelete, setIndexColumnDelete] = useState(-1);
  const [isAdd, setIsAdd] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openConfirmUpdateDialog, setOpenConfirmUpdateDialog] = useState(false);
  const [openWarningDialog, setOpenWarningDialog] = useState(false);
  const [isNotReadySubmit, setIsNotReadySubmit] = useState(true);
  const [routeChangeStarted, setRouteChangeStarted] = useState(false);
  const [currentslide, setCurrentslide] = useState(0);

  const [templates, setTemplates] = useState([]);
  const [file, setFile] = useState([]);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    const handleRouteChangeStart = url => {
      if (!isNotReadySubmit) {
        setOpenWarningDialog(true);
        setRouteChangeStarted(true);
        router.events.emit('routeChangeError');
        throw 'Routing canceled due to condition not met';
      }
    };

    const handleRouteChangeComplete = () => {
      setRouteChangeStarted(false);
    };

    router.events.on('routeChangeStart', handleRouteChangeStart);
    router.events.on('routeChangeComplete', handleRouteChangeComplete);

    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
      router.events.off('routeChangeComplete', handleRouteChangeComplete);
    };
  }, [router.events, isNotReadySubmit, routeChangeStarted]);

  const {
    getTemplate: { template }
  } = useSelector(s => s.template);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    register,
    formState: { errors, isDirty, dirtyFields }
  } = useForm({
    defaultValues: defaultValues,
    resolver: !onSearch ? yupResolver(schemaAdd) : yupResolver(schema),
    mode: 'onBlur'
  });

  // useFieldArray
  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray(
    {
      control, // control props comes from useForm (optional: if you are using FormContext)
      name: 'column_list' // unique name for your Field Array
    }
  );

  useEffect(() => {
    const params = parse(location.hash, { parseNumbers: false });
    if (Object.keys(params).length > 0) {
      fetchTextlinks(params);
      fetchAllTextlinkTitle(params);
    } else {
      fetchTextlinks(defaultValues);
      fetchAllTextlinkTitle(defaultValues);
    }

    dispatch(
      templateAction.getTemplate.request({ id: addMultipleTextlinksTemplateId })
    );
  }, []);

  useEffect(() => {
    const params = parse(location.hash, { parseNumbers: false });
    if (location.hash) {
      reset({
        ...params,
        category_id: params.category_id,
        page_id: params.page_id
      });
      setValue('id', params.id);
    }
  }, []);

  //Template
  useEffect(() => {
    if (template) {
      if (template.body_binary) {
        setTemplates({
          type: TemplateFileType.Custom,
          data: template.body_binary
        });
      }
    }
  }, [template]);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      setOpenConfirmUpdateDialog(false);
    }
  }, [errors]);

  useEffect(() => {
    if (listGroup?.length > 0) {
      let id = getValues('id');
      let group = listGroup.find(group => group.id === +id);
      setGroupSelected(group !== undefined ? group : defaultTextLink[0]);
    } else {
      setGroupSelected(defaultTextLink[0]);
    }
  }, [listGroup, watch('id')]);

  const onDownload = () => {
    // Template lấy từ db lên cho phép click để download.
    if (templates.type === TemplateFileType.Custom) {
      downloadBase64File(
        FileType.Excel,
        templates.data,
        'Add-multiple-text-link-template.xlsx'
      );
    }
  };

  const handleGetItems = response => {
    let listItem = [];
    if (response.length > 0) {
      for (let i of response) {
        if (i.data_display) {
          for (let j of i.data_display) {
            listItem.push({
              id: i.id,
              title: i.title,
              keyword: j.keyword,
              url: j.url
            });
          }
        }
      }
    }
    setItemsDisplayed(
      listItem.filter((item, index) => {
        return index >= page && index < (page + 1) * defaultLimit;
      })
    );
    setItems(listItem);
  };

  const handleGetAllTextlinkTitle = response => {
    let listGroupTextLink = [];
    if (response.length > 0) {
      for (let i of response) {
        listGroupTextLink.push({ id: i.id, title: i.title });
      }
      setListGroup(listGroupTextLink);
    }
  };

  const handleAddNewTextLinks = () => {
    let itemArray = [];
    for (let i = 0; i < 7; i++) {
      itemArray.push({ keyword: '', url: '' });
    }
    append({ idColumn: 0, title: '', data: itemArray });
    setIsAdd(false);
  };

  const onGetTextLinks = values => {
    fetchTextlinks(values);
    fetchAllTextlinkTitle(values);
  };

  const onSubmitTextLink = values => {
    let checkDataFalse = false;
    for (var item of values.column_list) {
      if (item.title.trim() !== '') {
        let emptyData = item.data.filter(
          obj => obj.keyword.trim() !== '' || obj.url.trim() !== ''
        );
        if (emptyData.length === 0) {
          toast.error(
            `Cột số ${values.column_list.indexOf(item) + 1} chưa có dữ liệu!`
          );
          checkDataFalse = true;
          break;
        }
      }
    }

    if (checkDataFalse) {
      setOpenConfirmUpdateDialog(false);
    } else {
      for (var item of values.column_list) {
        item.data = item.data.filter(
          obj => obj.keyword.trim() !== '' || obj.url.trim() !== ''
        );
        item.id = item.idColumn;
      }
      handleAddTextlinks(values);
    }
  };

  const onSubmit = e => {
    e.preventDefault();
    if (onSearch) {
      handleSubmit(onGetTextLinks)();
    } else {
      handleSubmit(onSubmitTextLink)();
    }
  };

  const handleCloseDialog = () => {
    setOpenConfirmDialog(false);
  };

  const handleOpenDialog = (data, isDeleteTitle) => {
    setDataDelete({ ...data, isDeleteTitle: isDeleteTitle });
    setOpenConfirmDialog(true);
  };

  const handleConfirm = () => {
    let params = { id: dataDelete.id };
    if (!dataDelete.isDeleteTitle) {
      params = { ...params, keyword: dataDelete.keyword };
    }
    handleDelete(params);
  };

  const handleDelete = async data => {
    const { response, success } = await textlinkServices.deleteTextlink({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });

    if (type === MSG_TYPES.SUCCESS) {
      if (dataDelete.isDeleteTitle) {
        fetchTextlinks(defaultValues);
        fetchAllTextlinkTitle(defaultValues);
      } else {
        const params = parse(location.hash, { parseNumbers: false });
        fetchTextlinks(params);
        fetchAllTextlinkTitle(params);
      }
    }
    setDataDelete({});
    setOpenConfirmDialog(false);
  };

  const handleAddTextlinks = async data => {
    const { response, success } = await textlinkServices.addTextlinks({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });

    setOpenConfirmUpdateDialog(false);

    if (type === MSG_TYPES.SUCCESS) {
      const params = getValues();
      fetchTextlinks({
        site_id: params.site_id,
        category_id: params.category_id,
        page_id: params.page_id
      });
    }
    setIsNotReadySubmit(true);
  };

  // FETCH DATA
  const fetchTextlinks = async params => {
    // Get text links
    let paramSetting = {
      site_id: params.site_id,
      category_id: params.category_id,
      page_id: params.page_id,
      id: params.id
    };
    setLoading(true);
    const { response, success } = await textlinkServices.getTextlinks({
      ...paramSetting
    });

    router.push(
      {
        pathname: '/text-link',
        hash: stringify({ ...paramSetting })
      },
      undefined,
      { shallow: true }
    );

    if (success) {
      handleGetItems(response);
      setLoading(false);
    } else {
      let message = response.message;
      setItems([]);
      if (params !== null) {
        toast.error(message);
      }
      for (var i = 0; i < 3; i++) {
        handleAddNewTextLinks();
      }
      setLoading(false);
    }
  };

  const fetchAllTextlinkTitle = async params => {
    // Get text links
    let paramSetting = {
      site_id: params.site_id,
      category_id: params.category_id,
      page_id: params.page_id
    };
    const { response, success } =
      await textlinkServices.getTextlinkFilterTitles({
        ...paramSetting
      });

    if (success) {
      handleGetAllTextlinkTitle(response);
    } else {
      let message = response.message;
      setListGroup([]);
      if (params !== null) {
        toast.error(message);
      }
    }
  };

  const handleUpload = async () => {
    let uploadData = getValues();
    let params = {
      site_id: uploadData.site_id,
      category_id: uploadData.category_id,
      page_id: uploadData.page_id
    };
    if (file.length === 0) {
      toast.error('File import không được để trống!');
    } else {
      setLoading(true);
      const { response, success } = await textlinkServices.addMultipleTextlinks(
        {
          ...params,
          body_binary: file[0]
        }
      );
      const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
      toast(response.message, { type });
      setLoading(false);

      if (type === MSG_TYPES.SUCCESS) {
        setFile([]);
        setOpenUploadDialog(false);
        fetchTextlinks(params);
      }
    }
  };

  const onFileChange = files => {
    setFile(files);
  };

  const CheckIsItem = () => {
    if (items && items.length > 0) {
      setIsNotReadySubmit(false);
    }
  };

  const handleMoveRouter = () => {
    setRouteChangeStarted(false);
    setIsNotReadySubmit(true);
    setOpenWarningDialog(false);
  };

  const handleConfirmStayRouter = () => {
    setOpenWarningDialog(false);
    setOpenConfirmUpdateDialog(true);
  };

  // limit add 30
  const handleAddPairKeywordUrl = (idColumn, title, data, i) => {
    if (data.length < 30) {
      remove(i);
      for (let index = 0; index < 30 - data.length; index++) {
        data.push({ keyword: '', url: '' });
      }
      insert(i, { idColumn: idColumn, title: title, data: data });
    } else {
      toast.error('Số cặp từ khóa và url đã vượt quá 30 cặp!');
    }
  };

  const pageChangeHandler = e => {
    setItemsDisplayed(
      items.filter((item, index) => {
        return index >= (e - 1) * defaultLimit && index < defaultLimit * e;
      })
    );
    setPage(e - 1);
  };

  // Update
  const onUpdate = (e, row) => {
    e.preventDefault();
    router.push(
      {
        pathname: '/text-link/edit',
        hash: stringify({
          ...row,
          category_id: getValues('category_id'),
          page_id: getValues('page_id')
        })
      },
      null,
      { shallow: true }
    );
  };

  // Add
  const onAdd = () => {
    router.push({ pathname: '/text-link/add' }, undefined, { shallow: true });
  };

  // render Action
  const renderActions = row => {
    return (
      <Stack
        direction={'row'}
        alignContent={'center'}
        spacing={1}
        justifyContent={'flex-end'}
      >
        <CustomButton
          sx={{ background: '#0096FF' }}
          width={120}
          content="Sửa"
          onClick={e => onUpdate(e, row)}
        />
        <CustomButton
          sx={{ background: '#47B5FF' }}
          width={120}
          content="Xóa"
          onClick={() => handleOpenDialog(row, false)}
        />
        <CustomButton
          sx={{ background: '#47B5FF' }}
          width={120}
          content="Xóa tiêu đề"
          onClick={() => handleOpenDialog(row, true)}
        />
      </Stack>
    );
  };

  //Columns
  const columns = [
    { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
    {
      id: 'title',
      label: 'Tiêu đề',
      minWidth: 150
    },
    {
      id: 'keyword',
      label: 'Keyword',
      minWidth: 70
      // render: item => handleChangeClickPhone(item)
    },
    {
      id: 'url',
      label: 'URL',
      minWidth: 70
      // render: item => handleUrlWebsite(item)
    },
    {
      id: 'fn',
      label: 'Thao tác',
      align: 'right',
      render: row => renderActions(row)
    }
  ];

  return (
    <>
      <Head>
        <title>Text link</title>
      </Head>
      <BackdropLoading />
      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Text link' }]} />}
      >
        <Box fullWidth>
          <form onSubmit={onSubmit}>
            <Stack
              spacing={{ xs: 1, sm: 2, md: 4 }}
              alignItems="flex-start"
              marginTop={2}
            >
              <Stack direction="row" spacing={2}>
                <SelectFilter
                  label="Website"
                  value={watch('site_id')}
                  onChange={v => setValue('site_id', v)}
                  dataSource={siteId}
                  sx={defaultSx}
                  error={!!errors?.site_id}
                  errorMessage={errors.site_id ? errors.site_id?.message : ''}
                  size={defaultSize}
                />
                <SelectFilter
                  label="Chuyên mục"
                  value={watch('category_id')}
                  onChange={v => {
                    setValue('category_id', v);
                    if (v === 1) {
                      pageId = [
                        {
                          value: 1,
                          label: 'Trang chủ'
                        }
                      ];
                      setValue('page_id', pageId[0].value);
                    } else {
                      pageId = [
                        {
                          value: 2,
                          label: 'Trang chủ BĐS'
                        }
                      ];
                      setValue('page_id', pageId[0].value);
                    }
                  }}
                  dataSource={categoriesId}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.category_id}
                  errorMessage={
                    errors.category_id ? errors.category_id?.message : ''
                  }
                />

                <SelectFilter
                  label="Trang SEO"
                  value={watch('page_id')}
                  onChange={v => setValue('page_id', v)}
                  dataSource={pageId}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.page_id}
                  errorMessage={errors.page_id ? errors.page_id?.message : ''}
                />

                {listGroup.length > 0 && (
                  <Autocomplete
                    id="id"
                    name="id"
                    options={[...defaultTextLink, ...listGroup]}
                    value={groupSelected}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label="Text link"
                        variant="outlined"
                      />
                    )}
                    getOptionLabel={option => option.title}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    size={defaultSize}
                    style={defaultSx}
                    onChange={(_event, group) => {
                      if (group) {
                        setValue('id', group.id);
                      }
                    }}
                  />
                )}

                <Stack direction="row" spacing={2} justifyContent="center">
                  <CustomButton
                    theme="buttonSearchSm"
                    type="submit"
                    content="Tìm kiếm"
                    onClick={() => setOnSearch(true)}
                  />
                  <CustomButton
                    theme="buttonCreateSm"
                    content="Thêm mới"
                    onClick={onAdd}
                  />
                </Stack>
              </Stack>
            </Stack>
          </form>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={true}
        style={{
          marginBottom: -14,
          overflow: 'visible'
        }}
      >
        <Stack
          direction="column"
          justifyContent="flex-start"
          alignItems="flex-start"
          spacing={3}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
            sx={{ width: '100%' }}
          >
            <div></div>
            <Stack
              direction="row"
              justifyContent="flex-start"
              alignItems="baseline"
              spacing={2}
            >
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                sx={{
                  ...defaultSxButton,
                  borderColor: '#B1B3B5',
                  color: '#000000'
                }}
                onClick={onDownload}
              >
                Tải mẫu file
              </Button>
              <Button
                variant="contained"
                startIcon={<FileUploadIcon />}
                sx={{ ...defaultSxButton }}
                onClick={() => setOpenUploadDialog(true)}
              >
                Import file
              </Button>
            </Stack>
          </Stack>

          {/* Text Link */}

          {/* {fields.length > 0 && (
            <TextLink
              length={fields.length}
              isAdd={isAdd}
              currentslide={currentslide}
              setCurrentslide={setCurrentslide}
            >
              {fields.map((field, index) => (
                <Stack
                  direction="column"
                  justifyContent="flex-start"
                  alignItems="flex-start"
                  spacing={0}
                  sx={{
                    width: '400px !important',
                    border: '1px solid #000000',
                    borderRadius: '4px 0px 0px 4px'
                  }}
                >
                  <FormControl
                    sx={{ width: '100%', margin: '0px' }}
                    variant="outlined"
                  >
                    <OutlinedInput
                      id="title-textlink-column"
                      key={field.idColumn}
                      {...register(`column_list.${index}.title`)}
                      onChange={() => setIsNotReadySubmit(false)}
                      sx={defaultSxTextfield}
                      error={
                        !!errors?.column_list
                          ? errors.column_list[index]?.title
                            ? true
                            : false
                          : false
                      }
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              handleAddPairKeywordUrl(
                                field.idColumn,
                                field.title,
                                field.data,
                                index
                              )
                            }
                          >
                            <AddIcon />
                          </IconButton>
                          <IconButton
                            onClick={() =>
                              handleOpenDialog(false, field.idColumn, index)
                            }
                          >
                            <ClearIcon />
                          </IconButton>
                        </InputAdornment>
                      }
                      placeholder={`Tiêu đề cột ${index + 1}`}
                    />
                  </FormControl>
                  <Stack
                    direction="column"
                    justifyContent="flex-start"
                    alignItems="flex-start"
                    spacing={0}
                    sx={{
                      width: '100%',
                      height: '373px',
                      maxHeight: '1680px',
                      overflow: 'scroll',
                      overflowX: 'hidden',
                      '::-webkit-scrollbar': {
                        width: '4px'
                      },

                      '*::-webkit-scrollbar-thumb': {
                        backgroundColor: '#DADCDF',
                        borderRadius: '8px'
                      }
                    }}
                  >
                    {field.data?.map((item, itemIndex) => (
                      <Stack
                        direction="row"
                        justifyContent="flex-start"
                        alignItems="flex-start"
                        spacing={0}
                        sx={{
                          width: '100%'
                        }}
                        key={item.id}
                      >
                        <TextField
                          id="keywork"
                          placeholder="Bộ tự khóa"
                          variant="outlined"
                          {...register(
                            `column_list.${index}.data.${itemIndex}.keyword`
                          )}
                          sx={{ ...defaultSxTextfield, width: '260px' }}
                          onChange={CheckIsItem}
                          error={
                            !!errors?.column_list &&
                              errors.column_list[index]?.data &&
                              errors.column_list[index]?.data.length > 0 &&
                              errors.column_list[index]?.data[itemIndex]?.keyword
                              ? true
                              : false
                          }
                        />
                        <TextField
                          id="url"
                          placeholder="Url"
                          variant="outlined"
                          {...register(
                            `column_list.${index}.data.${itemIndex}.url`
                          )}
                          sx={{ ...defaultSxTextfield, width: '140px' }}
                          onChange={CheckIsItem}
                          error={
                            !!errors?.column_list &&
                              errors.column_list[index]?.data &&
                              errors.column_list[index]?.data.length > 0 &&
                              errors.column_list[index]?.data[itemIndex]?.url
                              ? true
                              : false
                          }
                        />
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              ))}
            </TextLink>
          )} */}

          {items.length > 0 && (
            <SimpleTable
              rows={itemsDisplayed}
              columns={columns}
              count={Math.ceil(items.length / defaultLimit)}
              page={1 + page}
              total={items.length}
              onPageChange={e => pageChangeHandler(e)}
            />
          )}
        </Stack>
        <BackdropLoading loading={loading} />
      </Box>

      {/* Dialog  */}
      <Dialog
        open={openConfirmDialog}
        keepMounted
        onClose={handleCloseDialog}
        PaperProps={{
          style: defaultSxPaperDialog
        }}
      >
        <DialogTitle></DialogTitle>
        <IconButton
          aria-label="close"
          onClick={handleCloseDialog}
          sx={defaultSxCloseDialogButton}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <Typography sx={defaultSxContentDialog}>
            {dataDelete?.isDeleteTitle
              ? `Ban có thực sự muốn xóa tiêu đề  [${dataDelete?.title}]`
              : `Bạn có thực sự muốn xóa cặp keyword/url của tiêu đề [${dataDelete?.title}]`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={2}
            sx={{ width: '100%' }}
          >
            <Button
              onClick={handleCloseDialog}
              variant="outlined"
              sx={defaultSxButtonReject}
            >
              Hủy bỏ
            </Button>
            <Button
              onClick={handleConfirm}
              variant="contained"
              sx={defaultSxButtonAccept}
            >
              Xác nhận
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* Dialog Update/Add */}
      <Dialog
        open={openConfirmUpdateDialog}
        keepMounted
        onClose={() => setOpenConfirmUpdateDialog(false)}
        PaperProps={{
          style: defaultSxPaperDialog
        }}
      >
        <DialogTitle></DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => setOpenConfirmUpdateDialog(false)}
          sx={defaultSxCloseDialogButton}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <Typography sx={defaultSxContentDialog}>
            {'Bạn có thực sự muốn cập nhật thông tin'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={2}
            sx={{ width: '100%' }}
          >
            <Button
              sx={defaultSxButtonReject}
              type="button"
              onClick={() => setOpenConfirmUpdateDialog(false)}
            >
              Hủy bỏ
            </Button>
            <form onSubmit={onSubmit} style={defaultSxButtonAccept}>
              <Button
                type="submit"
                sx={defaultSxButtonAccept}
                onClick={() => setOnSearch(false)}
              >
                Xác nhận
              </Button>
            </form>
          </Stack>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openUploadDialog}
        onClose={() => setOpenUploadDialog(false)}
        PaperProps={{
          style: defaultSxPaperDialog
        }}
      >
        <DialogTitle sx={defaultSxContentDialog}>Upload file excel</DialogTitle>
        <DialogContent>
          <UploadExcel
            label="Tải lên file excel text link"
            name="excel"
            onChange={onFileChange}
            files={file}
            width={defaultSx.width.toString()}
          />
        </DialogContent>
        <DialogActions>
          <Button
            sx={defaultSxButtonReject}
            onClick={() => {
              setOpenUploadDialog(false);
              setFile([]);
            }}
          >
            Hủy bỏ
          </Button>
          <Button onClick={handleUpload} sx={defaultSxButtonAccept}>
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openWarningDialog}
        keepMounted
        onClose={() => setOpenWarningDialog(false)}
        PaperProps={{
          style: defaultSxPaperDialog
        }}
      >
        <DialogTitle></DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => setOpenWarningDialog(false)}
          sx={defaultSxCloseDialogButton}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <Typography sx={defaultSxContentDialog}>
            Bạn có muốn lưu thông tin chỉnh sửa
          </Typography>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={2}
            sx={{ width: '100%' }}
          >
            <Button onClick={handleMoveRouter} sx={defaultSxButtonReject}>
              Hủy bỏ
            </Button>
            <Button
              onClick={handleConfirmStayRouter}
              sx={defaultSxButtonAccept}
            >
              Xác nhận
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TextLinkPage;
