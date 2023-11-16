import {
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { BackdropLoading, CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useIsMobile } from 'hooks';
import {
  ButtonWrapper,
  ImageContentSmall,
  ImageContentUpdate,
  ImageWrapperUpdate
} from '../style';
import { useDispatch, useSelector } from 'react-redux';
import { userBusinessAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { FilterKeys, MSG_TYPES, SysTableBusiness } from 'utils';
import { userBusinessServices } from 'services/user-business-services';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const defaultSpacing = { xs: 1, sm: 2 };

const RadioSelected = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const UpdateClassifiedsBusiness = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const refInputName = useRef(null);
  const refInputLogo = useRef(null);

  const {
    userBusinessDetail: { loading, detail },
    updateApproved: { loading: isUpdate, message: messageUpdate, id: idNext }
  } = useSelector(state => state.userBusiness);
  const paramsLocalStorage = JSON.parse(
    localStorage.getItem(FilterKeys.ClassifiedsBusiness)
  );
  const { id } = parse(location.hash, {
    parseNumbers: true
  });

  const [detailId, setIdDetailId] = useState();
  const [typeInValidLogo, setTypeInValidLogo] = useState('');
  const [typeInValidName, setTypeInValidName] = useState('');
  const [nameInvalid, setNameInvalid] = useState('');
  const [logoInvalid, setLogoInvalid] = useState('');
  const [isFocusLogo, setFocusLogo] = useState(false);
  const [isFocusName, setFocusName] = useState(false);
  const [sysCodeLogo, setSysCodeLogo] = useState([]);
  const [sysCodeName, setSysCodeName] = useState([]);
  const [isDisable, setIsDisable] = useState(false);
  const [radioLogo, setRadioLogo] = useState(RadioSelected[0].value);
  const [radioName, setRadioName] = useState(RadioSelected[0].value);

  useEffect(() => {
    return () => dispatch(userBusinessAction.cleanMessage());
  }, []);

  useEffect(() => {
    if (id) {
      dispatch(userBusinessAction.getDetailUserBusiness.request({ id }));
      setIdDetailId(id);
    }
  }, [id]);

  // Get SysTable
  useEffect(() => {
    getSysTableName();
    getSysTableLogo();
  }, []);

  // SysTable Name
  const getSysTableName = async () => {
    const name = SysTableBusiness[0].code;
    const idName = SysTableBusiness[0].id;
    const paramsName = {
      [`${name}`]: [`${idName}`]
    };
    const { response } = await userBusinessServices.getInvalidMessage(
      paramsName
    );
    setSysCodeName(response);
  };

  // SysTable Logo
  const getSysTableLogo = async () => {
    const logo = SysTableBusiness[1].code;
    const idLogo = SysTableBusiness[1].id;
    const paramsLogo = {
      [`${logo}`]: [`${idLogo}`]
    };
    const { response } = await userBusinessServices.getInvalidMessage(
      paramsLogo
    );
    setSysCodeLogo(response);
  };

  // Focus input
  useEffect(() => {
    if (isFocusLogo) {
      refInputLogo.current?.focus();
      refInputLogo.current?.select();
    }
  }, [isFocusLogo]);
  useEffect(() => {
    if (isFocusName) {
      refInputName.current?.focus();
      refInputName.current?.select();
    }
  }, [isFocusName]);

  // Update action
  useEffect(() => {
    if (messageUpdate?.content) {
      const { type, content } = messageUpdate;
      const onClose = () => dispatch(userBusinessAction.cleanMessageUpdate());
      toast(content, { type, onClose });
      if (messageUpdate.type === MSG_TYPES.SUCCESS) {
        if (idNext === 0) {
          onBackToList();
        } else {
          getNewDetailForPathname(idNext);
          resetLogoForm();
          resetNameForm();
        }
      }
    }
  }, [messageUpdate, idNext]);

  // Handle disable button
  useEffect(() => {
    const isLogo = radioLogo === RadioSelected[0].value ? true : false;
    const isName = radioName === RadioSelected[0].value ? true : false;
    {
      (!isLogo && !isName && logoInvalid === '') ||
      (!isLogo && !isName && nameInvalid === '') ||
      (!isLogo && !isName && logoInvalid === '' && nameInvalid === '')
        ? setIsDisable(true)
        : !isLogo && isName && logoInvalid === ''
        ? setIsDisable(true)
        : !isName && isLogo && nameInvalid === ''
        ? setIsDisable(true)
        : setIsDisable(false);
    }
  }, [radioLogo, radioName, nameInvalid, logoInvalid]);

  const handleSelectedRadioLogo = (e, value) => {
    if (value === RadioSelected[0].value) {
      resetLogoForm();
    }
    setRadioLogo(value);
  };

  const handleSelectedRadioName = (e, value) => {
    if (value === RadioSelected[0].value) {
      resetNameForm();
    }
    setRadioName(value);
  };

  const onBackToList = () => {
    router.push(
      {
        pathname: '/classifieds-business',
        hash: stringify(paramsLocalStorage)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const getNewDetailForPathname = id => {
    router.push({
      pathname: '/classifieds-business/update',
      hash: stringify({
        id: id
      })
    });
  };

  // Handle update
  const handleChangeStatusApproved = () => {
    const isLogo = radioLogo === RadioSelected[0].value ? true : false;
    const isName = radioName === RadioSelected[0].value ? true : false;
    const params = {
      id: detailId,
      image_approved: isLogo,
      name_approved: isName
    };
    const paramsRequest =
      !isLogo && !isName
        ? { ...params, image_invalid: logoInvalid, name_invalid: nameInvalid }
        : !isLogo && isName
        ? { ...params, image_invalid: logoInvalid }
        : !isName && isLogo
        ? { ...params, name_invalid: nameInvalid }
        : { ...params };

    dispatch(userBusinessAction.updateStatusApproved.request(paramsRequest));
  };

  // Message
  const handleChangeNameInvalid = e => {
    setNameInvalid(e.target.value);
  };
  const handleChangeLogoInvalid = e => {
    setLogoInvalid(e.target.value);
  };

  // Select
  const handleChangeErrorLogo = (e, value) => {
    setFocusLogo(true);
    setLogoInvalid(value?.props.children);
    setTypeInValidLogo(e.target.value);
  };
  const handleChangeErrorName = (e, value) => {
    setFocusName(true);
    setNameInvalid(value?.props.children);
    setTypeInValidName(e.target.value);
  };

  // Focus Message
  const onFocus = e =>
    e.currentTarget.setSelectionRange(
      e.currentTarget.value.length,
      e.currentTarget.value.length
    );

  // Reset Form
  const resetLogoForm = () => {
    setFocusLogo(false);
    setLogoInvalid('');
    setTypeInValidLogo('');
    setRadioLogo(RadioSelected[0].value);
  };
  const resetNameForm = () => {
    setFocusName(false);
    setNameInvalid('');
    setTypeInValidName('');
    setRadioName(RadioSelected[0].value);
  };

  const RenderImage = ({ image, name, isNew }) => {
    return (
      <Stack direction={'column'} alignItems={'center'} spacing={1}>
        <Typography variant="subtitle1">
          {isNew ? 'Thông tin chờ duyệt' : 'Thông tin trước đó'}
        </Typography>

        <ImageWrapperUpdate>
          {image === 'default_image' ? (
            <ImageContentUpdate />
          ) : (
            <Link href={`${image}`}>
              <a target="_blank">
                <ImageContentUpdate src={image} />
              </a>
            </Link>
          )}
        </ImageWrapperUpdate>
        <Typography variant="subtitle1" fontWeight="bold">
          {name ? name : ''}
        </Typography>
      </Stack>
    );
  };

  const renderActionFormLogo = useMemo(() => {
    return (
      <Stack
        spacing={1}
        direction="column"
        justifyContent="center"
        alignItems="flex-start"
      >
        <Stack
          direction="row"
          justifyContent="flex-start"
          alignItems="flex-end"
        >
          <Typography variant="subtitle1" fontWeight="bold" paddingRight={2}>
            Logo doanh nghiệp:
          </Typography>

          <Stack paddingLeft={4}>
            <Link href={detail?.image ? `${detail?.image}` : '#'}>
              <ImageContentSmall src={detail?.image ? detail?.image : ''} />
            </Link>
          </Stack>
        </Stack>

        <RadioGroup
          name="name_approved"
          row
          value={radioLogo}
          onChange={handleSelectedRadioLogo}
        >
          {RadioSelected.map(i => {
            return (
              <FormControlLabel
                key={i.value}
                value={i.value}
                control={<Radio />}
                label={i.label}
              />
            );
          })}
        </RadioGroup>

        {radioLogo === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
              required
            >
              <InputLabel id="type_invalid_logo ">Chọn lỗi logo</InputLabel>
              <Select
                displayEmpty
                value={typeInValidLogo}
                labelId="type_invalid_logo"
                label=" Chọn lỗi logo"
                onChange={handleChangeErrorLogo}
              >
                {sysCodeLogo?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <TextField
                variant="outlined"
                id="image_invalid"
                label="Lỗi"
                type="text"
                inputRef={refInputLogo}
                value={logoInvalid}
                onChange={event => handleChangeLogoInvalid(event)}
                size={defaultSize}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                onBlur={() => {
                  setFocusLogo(false);
                }}
                onFocus={onFocus}
              />
            </FormControl>
          </>
        ) : (
          <div></div>
        )}
      </Stack>
    );
  }, [
    detail,
    logoInvalid,
    refInputLogo,
    radioLogo,
    typeInValidLogo,
    isFocusLogo,
    sysCodeLogo,
    isMobile
  ]);

  const renderActionFormName = useMemo(() => {
    return (
      <Stack
        spacing={1}
        direction="column"
        justifyContent="center"
        alignItems="flex-start"
      >
        <Stack
          direction="row"
          justifyContent="flex-start"
          alignItems="flex-end"
        >
          <Typography variant="subtitle1" fontWeight="bold" paddingRight={2}>
            Tên doang nghiệp:
          </Typography>

          <Typography variant="subtitle1" fontWeight="bold">
            {detail?.name}
          </Typography>
        </Stack>

        <RadioGroup
          name="name_approved"
          row
          value={radioName}
          onChange={handleSelectedRadioName}
        >
          {RadioSelected.map(i => {
            return (
              <FormControlLabel
                key={i.value}
                value={i.value}
                control={<Radio />}
                label={i.label}
              />
            );
          })}
        </RadioGroup>
        {radioName === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
              required
            >
              <InputLabel id="type_invalid_logo ">Chọn lỗi tên</InputLabel>
              <Select
                displayEmpty
                value={typeInValidName}
                labelId="type_invalid_logo"
                label=" Chọn lỗi tên"
                onChange={handleChangeErrorName}
                size={defaultSize}
              >
                {sysCodeName?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <TextField
                variant="outlined"
                id="name_inval"
                label="Lỗi"
                type="text"
                inputRef={refInputName}
                value={nameInvalid}
                onChange={event => handleChangeNameInvalid(event)}
                size={defaultSize}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                onBlur={() => {
                  setFocusName(false);
                }}
                onFocus={onFocus}
              />
            </FormControl>
          </>
        ) : (
          <div></div>
        )}
      </Stack>
    );
  }, [
    detail,
    nameInvalid,
    refInputName,
    radioName,
    typeInValidName,
    isFocusName,
    sysCodeName,
    isMobile
  ]);

  const renderContentInfo = useMemo(() => {
    return (
      <Stack
        direction="row"
        justifyContent={!isMobile ? 'flex-start' : 'center'}
        alignItems={!isMobile ? 'flex-start' : 'center'}
        spacing={2}
      >
        <RenderImage image={detail?.image} name={detail?.name} isNew={true} />
        {detail.old_name !== '' ? (
          <RenderImage image={detail?.old_image} name={detail?.old_name} />
        ) : (
          <></>
        )}
      </Stack>
    );
  }, [detail, isMobile]);

  const actionButton = useMemo(() => {
    return (
      <Stack
        direction="row"
        justifyContent={'flex-start'}
        alignItems="center"
        spacing={defaultSpacing}
      >
        <CustomButton
          content="Quay lại"
          theme="buttonBackSm"
          onClick={onBackToList}
        />
        <ButtonWrapper
          $background="blue"
          loading={isUpdate}
          disabled={isDisable}
          onClick={() => handleChangeStatusApproved()}
        >
          Xác nhận và tiếp tục
        </ButtonWrapper>
      </Stack>
    );
  }, [
    isUpdate,
    logoInvalid,
    nameInvalid,
    radioLogo,
    radioName,
    isDisable,
    detailId,
    isMobile,
    detail
  ]);

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[
            { label: 'Doanh nghiệp chờ duyệt' },
            { label: 'Cập nhật thông tin' }
          ]}
        />
      }
    >
      <BackdropLoading loading={loading} />
      <Stack
        direction="column"
        justifyContent="flex-start"
        alignItems="stretch"
        spacing={2}
      >
        <Stack
          direction="row"
          alignItems={!isMobile ? 'stretch' : 'center'}
          justifyContent={!isMobile ? 'flex-start' : 'center'}
          spacing={defaultSpacing}
          paddingLeft={!isMobile ? 20 : 0}
        >
          {renderContentInfo}
        </Stack>
        <Stack
          direction="column"
          justifyContent={'center'}
          alignItems={'flex-start'}
          spacing={2}
        >
          {renderActionFormName}
          {renderActionFormLogo}
        </Stack>

        {actionButton}
      </Stack>
    </Page>
  );
};

export default UpdateClassifiedsBusiness;
