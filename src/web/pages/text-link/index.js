import {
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
  TemplateFileType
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
  site_id: '',
  category_id: '',
  page_id: ''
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

const schema = yup.object().shape({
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
    .required('Bạn chưa chọn trang')
});

const TextLinkPage = () => {
  const router = useRouter();
  const [items, setItems] = useState([]);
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
    } else {
      reset({ ...defaultValues });
      for (var i = 0; i < 3; i++) {
        handleAddNewTextLinks();
      }
    }
  }, []);

  // TextLinks
  useEffect(() => {
    if (items.length > 0) {
      for (let i of items) {
        {
          append({
            idColumn: i.id,
            title: i.title,
            data: handlerAddTextLinkData(i.data_display)
          });
        }
      }
    }
  }, [items]);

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

  const handlerAddTextLinkData = dataDisplay => {
    let itemArray = [];
    if (dataDisplay) {
      for (let i of dataDisplay) {
        itemArray.push({ keyword: i.keyword, url: i.url });
      }
    }
    return itemArray;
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

  const handleOpenDialog = (isAdd, idColumn, indexColumn) => {
    if (isAdd) {
      setIsAdd(true);
      setOpenConfirmDialog(true);
    } else {
      setIsAdd(false);
      if (idColumn > 0) {
        setIdColumnDelete(idColumn);
        setIndexColumnDelete(indexColumn);
      } else {
        setIndexColumnDelete(indexColumn);
      }
      setOpenConfirmDialog(true);
    }
  };

  const handleConfirm = () => {
    if (isAdd) {
      handleAddNewTextLinks();
    } else {
      if (idColumnDelete > 0 && items.length > 3) {
        handleDeleteColumn({ id: idColumnDelete });
      } else {
        if (indexColumnDelete < 3) {
          toast.error('Không thể xóa cột, số lượng cột tối thiểu là 3!');
        } else {
          remove(indexColumnDelete);
          toast.success('Xóa cột thành công');
        }
      }
    }
    setOpenConfirmDialog(false);
  };

  const handleDeleteColumn = async data => {
    const { response, success } = await textlinkServices.deleteTextlink({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });

    setIdColumnDelete(0);

    if (type === MSG_TYPES.SUCCESS) {
      const params = parse(location.hash, { parseNumbers: false });
      fetchTextlinks(params);
    }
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

  const fetchTextlinks = async params => {
    // Get text links
    remove();
    let paramSetting = {
      site_id: params.site_id,
      category_id: params.category_id,
      page_id: params.page_id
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
      setItems(response);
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

                <Stack direction="row" spacing={2} justifyContent="center">
                  <CustomButton
                    theme="buttonSearchSm"
                    type="submit"
                    content="Tìm kiếm"
                    onClick={() => setOnSearch(true)}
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
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              sx={{
                ...defaultSxButton,
                backgroundColor: '#EAEEFD',
                color: '#1F7CF7',
                '&:hover': {
                  background: 'none'
                }
              }}
              onClick={() => handleOpenDialog(true)}
            >
              Thêm cột
            </Button>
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

          {fields.length > 0 && (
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
                    {!!errors?.column_list &&
                    errors.column_list[index]?.title ? (
                      <FormHelperText error>
                        {errors.column_list[index].title?.message}
                      </FormHelperText>
                    ) : (
                      false
                    )}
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
                          helperText={
                            !!errors?.column_list &&
                            errors.column_list[index]?.data &&
                            errors.column_list[index]?.data.length > 0 &&
                            errors.column_list[index]?.data[itemIndex]?.keyword
                              ? errors.column_list[index]?.data[itemIndex]
                                  ?.keyword.message
                              : ''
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
                          helperText={
                            !!errors?.column_list &&
                            errors.column_list[index]?.data &&
                            errors.column_list[index]?.data.length > 0 &&
                            errors.column_list[index]?.data[itemIndex]?.url
                              ? errors.column_list[index]?.data[itemIndex]?.url
                                  .message
                              : ''
                          }
                        />
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              ))}
            </TextLink>
          )}

          <Stack
            direction="row"
            justifyContent="flex-end"
            sx={{ width: '100%' }}
          >
            <div>
              <Button
                variant="contained"
                sx={{ ...defaultSxButton, width: '100%' }}
                disabled={isNotReadySubmit}
                onClick={() => setOpenConfirmUpdateDialog(true)}
              >
                Cập nhật thông tin
              </Button>
            </div>
          </Stack>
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
            {isAdd
              ? 'Bạn có thực sự muốn thêm cột'
              : 'Bạn có thực sự muốn xóa cột'}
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
            width={defaultSx.width}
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
