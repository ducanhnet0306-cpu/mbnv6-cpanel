import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import Head from 'next/head';
import { BreadCrumb, Page } from 'components/layout/common';
import {
  Autocomplete,
  Container,
  Divider,
  Stack,
  TextField,
  FormControl,
  OutlinedInput,
  Dialog,
  DialogTitle,
  IconButton,
  DialogActions,
  DialogContent,
  Button,
  Typography
} from '@mui/material';
import { CustomButton, SelectFilter } from 'components/common';
import { textlinkServices } from 'services';
import { Controller, useForm, useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import CloseIcon from '@mui/icons-material/Close';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import CircularProgress from '@mui/material/CircularProgress';

const defaultSx = { background: 'white' };
const defaultSize = 'small';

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

const defaultSxPaperDialog = {
  width: '400px',
  borderRadius: '16px',
  gap: '24px',
  padding: '20px 24px'
};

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

const defaultSiteId = 1;

const defaultValues = {
  site_id: 1,
  category_id: 1,
  page_id: 1,
  group_id: 0
};

const defaultTextLink = [{ id: 0, title: 'Nhóm mới' }];

const TextLinkForm = ({ isAdd }) => {
  const { id, keyword, url, page_id, category_id, title, offset, preId } =
    parse(location.hash, { parseNumbers: true });
  const router = useRouter();
  const [listGroup, setListGroup] = useState([]);
  const [groupSelected, setGroupSelected] = useState();
  const [titleTextLink, setTitleTextLink] = useState('');
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validate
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
      .required('Bạn chưa chọn trang'),
    group_id: yup.number(),
    column_list: yup.array().of(
      yup.object().shape({
        title: yup
          .string()
          .test(
            'len',
            'Tiêu đề không vượt quá 150 ký tự',
            val => val.length <= 150
          )
          .required('Tiêu đề không được trống'),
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

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    register,
    setError,
    formState: { errors, isDirty, dirtyFields }
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onChange'
  });

  // useFieldArray
  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray(
    {
      control, // control props comes from useForm (optional: if you are using FormContext)
      name: 'column_list' // unique name for your Field Array
    }
  );
  // useEffects
  useEffect(() => {
    if (category_id === 1) {
      pageId = [
        {
          value: 1,
          label: 'Trang chủ'
        }
      ];
    } else {
      pageId = [
        {
          value: 2,
          label: 'Trang chủ BĐS'
        }
      ];
    }
    fetchAllTextlink({
      site_id: defaultSiteId,
      category_id: category_id || 1,
      page_id: page_id || 1
    });
    if (!isAdd) {
      remove();
      setValue('category_id', category_id);
      setValue('page_id', page_id);
      setValue('group_id', id);
      setGroupSelected(id);
      append({
        idColumn: id,
        title: title,
        data: handlerAddTextLinkData()
      });
    } else {
      remove();
      setValue('category_id', category_id);
      setValue('page_id', page_id);
      append({
        idColumn: defaultTextLink[0].id,
        title: '',
        data: handlerAddTextLinkData()
      });
    }
  }, []);

  useEffect(() => {
    fetchAllTextlink({
      site_id: defaultSiteId,
      category_id: getValues('category_id'),
      page_id: getValues('page_id')
    });
  }, [watch('category_id')]);

  useEffect(() => {
    let group;
    if (listGroup?.length > 0) {
      group = listGroup.find(group => group.id === getValues('group_id'));
      setGroupSelected(group !== undefined ? group : defaultTextLink[0]);

      if (isAdd) {
        if (group === undefined) {
          group = defaultTextLink[0];
        }
        remove();
        insert(0, {
          idColumn: group.id,
          title: group.id == 0 ? '' : group.title,
          data: handlerAddTextLinkData()
        });
      }
      if (group.id !== 0) {
        setTitleTextLink(group.title);
      }
    } else {
      setGroupSelected(defaultTextLink[0]);
    }
  }, [listGroup, watch('group_id')]);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      setOpenConfirmDialog(false);
    }
  }, [errors]);

  // Handler

  const handlerAddTextLinkData = () => {
    let itemArray = [];
    if (!isAdd) {
      itemArray.push({ keyword: keyword, url: url });
    } else {
      itemArray.push({ keyword: '', url: '' });
    }
    return itemArray;
  };

  const handleAddPair = field => {
    remove(0);
    field.data.push({ keyword: '', url: '' });
    insert(0, {
      idColumn: field.idColumn,
      title: titleTextLink,
      data: field.data
    });
  };

  const fetchAllTextlink = async params => {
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
      handleGetAllTextlink(response);
    } else {
      let message = response.message;
      setListGroup(defaultTextLink);
      if (params !== null) {
        toast.error(message);
      }
      setLoading(false);
    }
  };

  const handleGetAllTextlink = response => {
    let listGroupTextLink = defaultTextLink;
    if (response.length > 0) {
      for (let i of response) {
        listGroupTextLink.push({ id: i.id, title: i.title });
      }
      setListGroup(listGroupTextLink);
    }
  };

  const onSubmit = data => {
    setOpenConfirmDialog(true);
  };

  const handleAction = () => {
    if (isAdd && groupSelected?.id === 0) {
      handleSubmit(onSubmitAddTextLink)();
    } else {
      handleSubmit(onSubmitUpdateTextLink)();
    }
  };

  const onSubmitAddTextLink = values => {
    let params = {
      id: values.group_id,
      site_id: values.site_id,
      category_id: values.category_id,
      page_id: values.page_id,
      title: values.column_list[0].title
    };
    if (values.column_list[0].data.length > 0) {
      let dataError;
      let trimData = values.column_list[0].data.map(item => ({
        keyword: item.keyword.trim(),
        url: item.url.trim()
      }));
      dataError = trimData.filter(
        obj =>
          (obj.keyword.trim() !== '' && obj.url.trim() === '') ||
          (obj.keyword.trim() === '' && obj.url.trim() !== '')
      );
      trimData = trimData.filter(
        obj => obj.keyword.trim() !== '' && obj.url.trim() !== ''
      );
      if (trimData.length == 0 || dataError.length > 0) {
        setOpenConfirmDialog(false);
        toast.error('Text link chưa có đầy đủ cặp dữ liệu keyword/url!');
      } else {
        params = { ...params, data: trimData };
        handleAddTextlinks(params);
      }
    } else {
      setOpenConfirmDialog(false);
      toast.error('Text link chưa có dữ liệu cặp keyword/url!');
    }
  };

  const handleAddTextlinks = async data => {
    setLoading(true);
    const { response, success } = await textlinkServices.addTextlink({
      ...data
    });

    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    setLoading(false);
    toast(response.message, { type });
    setOpenConfirmDialog(false);
    if (type === MSG_TYPES.SUCCESS) {
      router.push(
        {
          pathname: '/text-link',
          hash: stringify({
            site_id: defaultSiteId,
            category_id: category_id || 1,
            page_id: page_id || 1,
            id: preId || id || 0,
            offset: offset || 0,
            isSearchPageNotZero: preId !== 0 && offset !== 0 ? true : false,
            preId: preId
          })
        },
        null,
        { shallow: true }
      );
    } else {
      let message = response.message;
      toast.error(message);
    }
  };

  const onSubmitUpdateTextLink = values => {
    let params = {
      id: values.group_id,
      keyword_old: keyword || ''
    };
    if (values.column_list[0].data.length > 0) {
      let dataError;
      let trimData = values.column_list[0].data.map(item => ({
        keyword: item.keyword.trim(),
        url: item.url.trim()
      }));
      dataError = trimData.filter(
        obj =>
          (obj.keyword.trim() !== '' && obj.url.trim() === '') ||
          (obj.keyword.trim() === '' && obj.url.trim() !== '')
      );
      trimData = trimData.filter(
        obj => obj.keyword.trim() !== '' && obj.url.trim() !== ''
      );
      if (trimData.length == 0 || dataError.length > 0) {
        setOpenConfirmDialog(false);
        toast.error('Text link chưa có đầy đủ cặp dữ liệu keyword/url!');
      } else {
        params = { ...params, keyword_new: trimData };
        handleUpdateTextlinks(params);
      }
    } else {
      setOpenConfirmDialog(false);
      toast.error('Text link chưa có dữ liệu cặp keyword/url!');
    }
  };

  const handleUpdateTextlinks = async data => {
    setLoading(true);
    const { response, success } = await textlinkServices.updateTextlink({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;

    setLoading(false);
    toast(response.message, { type });

    setOpenConfirmDialog(false);

    if (type === MSG_TYPES.SUCCESS) {
      router.push(
        {
          pathname: '/text-link',
          hash: stringify({
            site_id: defaultSiteId,
            category_id: category_id || 1,
            page_id: page_id || 1,
            id: preId || id || 0,
            offset: offset || 0,
            isSearchPageNotZero: preId !== 0 && offset !== 0 ? true : false,
            preId: preId
          })
        },
        null,
        { shallow: true }
      );
    } else {
      let message = response.message;
      toast.error(message);
    }
  };

  const onBackToList = e => {
    e.preventDefault();
    router.push(
      {
        pathname: '/text-link',
        hash: stringify({
          site_id: defaultSiteId,
          category_id: category_id || 1,
          page_id: page_id || 1,
          id: preId || id || 0,
          offset: offset || 0,
          isSearchPageNotZero: preId !== 0 && offset !== 0 ? true : false,
          preId: preId
        })
      },
      null,
      { shallow: true }
    );
  };

  return (
    <>
      <Head>
        {isAdd === true ? (
          <title>Thêm text link</title>
        ) : (
          <title>Cập nhật text link</title>
        )}
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              isAdd === true
                ? { label: 'Thêm textlink' }
                : { label: 'Cập nhật textlink' }
            ]}
          />
        }
      >
        <Container maxWidth="sm">
          {/* onSubmit={handleSubmit(onSubmit)} */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              spacing={2}
              mt={2}
              justifyContent="center"
              divider={<Divider flexItem />}
            >
              {listGroup.length > 0 && (
                <>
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
                    disabled={!isAdd || groupSelected?.id !== 0}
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
                    disabled={!isAdd || groupSelected?.id !== 0}
                    size={defaultSize}
                    error={!!errors?.page_id}
                    errorMessage={errors.page_id ? errors.page_id?.message : ''}
                  />

                  {isAdd && (
                    <Autocomplete
                      id="group_id"
                      name="group_id"
                      options={listGroup}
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
                          setValue('group_id', group.id);
                        }
                      }}
                    />
                  )}

                  {/* Form */}
                  {fields.map((field, index) => (
                    <>
                      <TextField
                        id="title"
                        label="Tiêu đề cột"
                        key={field.idColumn}
                        disabled={!isAdd || groupSelected?.id !== 0}
                        {...register(`column_list.${index}.title`)}
                        value={titleTextLink}
                        onChange={e => setTitleTextLink(e.target.value)}
                        // sx={defaultSxTextfield}
                        error={
                          !!errors?.column_list
                            ? errors.column_list[index]?.title &&
                              (titleTextLink === '' ||
                                titleTextLink.length >= 150)
                              ? true
                              : false
                            : false
                        }
                        helperText={
                          !!errors?.column_list &&
                          errors.column_list[index]?.title &&
                          (titleTextLink === '' || titleTextLink.length >= 150)
                            ? errors.column_list[index]?.title?.message
                            : ''
                        }
                        placeholder={`Tiêu đề cột`}
                      />

                      {field.data?.map((item, itemIndex) => (
                        <Stack
                          direction="row"
                          justifyContent="flex-start"
                          alignItems="baseline"
                          spacing={3}
                          sx={{
                            width: '100%'
                          }}
                          key={item.id}
                        >
                          <TextField
                            label="Keyword"
                            id="keywork"
                            placeholder="Bộ tự khóa"
                            variant="outlined"
                            {...register(
                              `column_list.${index}.data.${itemIndex}.keyword`
                            )}
                            sx={{ width: '100%' }}
                            // onChange={CheckIsItem}
                            error={
                              !!errors?.column_list &&
                              errors.column_list[index]?.data &&
                              errors.column_list[index]?.data.length > 0 &&
                              errors.column_list[index]?.data[itemIndex]
                                ?.keyword
                                ? true
                                : false
                            }
                            helperText={
                              !!errors?.column_list &&
                              errors.column_list[index]?.data &&
                              errors.column_list[index]?.data.length > 0 &&
                              errors.column_list[index]?.data[itemIndex]
                                ?.keyword
                                ? errors.column_list[index]?.data[itemIndex]
                                    ?.keyword?.message
                                : ''
                            }
                          />
                          <TextField
                            label="Url"
                            id="url"
                            placeholder="Url"
                            variant="outlined"
                            {...register(
                              `column_list.${index}.data.${itemIndex}.url`
                            )}
                            sx={{ width: '100%' }}
                            // onChange={CheckIsItem}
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
                                ? errors.column_list[index]?.data[itemIndex]
                                    ?.url?.message
                                : ''
                            }
                          />
                        </Stack>
                      ))}
                      {isAdd && (
                        <CustomButton
                          theme="buttonCreateSm"
                          content="Thêm cặp Keyword/Url"
                          onClick={() => handleAddPair(field)}
                        />
                      )}
                    </>
                  ))}
                  {/* Form */}
                </>
              )}
              <Stack direction="row" justifyContent="space-between" spacing={2}>
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  type="button"
                  onClick={e => onBackToList(e)}
                />

                <CustomButton
                  type="submit"
                  content={isAdd === true ? 'Thêm mới' : 'Cập nhật'}
                  theme={isAdd === true ? 'buttonCreateSm' : 'buttonUpdateSm'}
                  // disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>
      <Dialog
        open={openConfirmDialog}
        keepMounted
        onClose={() => setOpenConfirmDialog(false)}
        PaperProps={{
          style: defaultSxPaperDialog
        }}
      >
        <DialogTitle></DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => setOpenConfirmDialog(false)}
          sx={defaultSxCloseDialogButton}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <Typography sx={defaultSxContentDialog}>
            {isAdd
              ? 'Bạn có thực sự muốn thêm mới text link'
              : 'Bạn có thực sự muốn cập nhật dữ liệu'}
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
              onClick={() => setOpenConfirmDialog(false)}
            >
              Hủy bỏ
            </Button>

            <Button
              type="button"
              sx={defaultSxButtonAccept}
              onClick={handleAction}
            >
              {loading ? <CircularProgress color="inherit" /> : 'Xác nhận'}
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TextLinkForm;
