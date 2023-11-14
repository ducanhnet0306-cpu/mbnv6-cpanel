import {
  Divider,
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

const TypeInValidMessage = [
  { value: 'is_approved', label: 'Duyệt Logo' },
  { value: 'approved', label: 'Không Duyệt Logo' }
];

const UpdateClassifiedsBusiness = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const refInputName = useRef(null);
  const refInputLogo = useRef(null);
  const paramsLocalStorage = JSON.parse(
    localStorage.getItem(FilterKeys.ClassifiedsBusiness)
  );
  const { id } = parse(location.hash, {
    parseNumbers: true
  });

  const [radioSelectedImage, setRadioSelectedImage] = useState(
    RadioSelected[1].value
  );
  const [radioSelectedName, setRadioSelectedName] = useState(
    RadioSelected[1].value
  );
  const [invalidMessage, setInvalidMessage] = useState('');
  const [detailId, setIdDetailId] = useState();

  const [typeInValidLogo, setTypeInValidLogo] = useState('');
  const [typeInValidName, setTypeInValidName] = useState('');

  const [nameInvalid, setNameInvalid] = useState('');
  const [logoInvalid, setLogoInvalid] = useState('');

  const [isFocusLogo, setFocusLogo] = useState(false);
  const [isFocusName, setFocusName] = useState(false);

  const {
    userBusinessDetail: { loading, detail },
    updateApproved: { loading: isUpdate, message: messageUpdate, id: idNext }
  } = useSelector(state => state.userBusiness);

  const [sysCodeLogo, setSysCodeLogo] = useState([]);
  const [sysCodeName, setSysCodeName] = useState([]);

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
  const getSysTableName = async () => {
    const name = SysTableBusiness[0]?.i?.code;
    const idName = SysTableBusiness[0]?.i?.id;
    const paramsName = {
      [`${name}`]: [`${idName}`]
    };
    const { response } = await userBusinessServices.getInvalidMessage(
      paramsName
    );
    setSysCodeName(response);
  };
  const getSysTableLogo = async () => {
    const logo = SysTableBusiness[1]?.i?.code;
    const idLogo = SysTableBusiness[1]?.i?.id;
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
          convertDefaultValue();
        }
      }
    }
  }, [messageUpdate, idNext]);

  const handleSelectedRadioImage = (e, value) => {
    if (value === RadioSelected[0].value) {
      resetLogoForm();
    }
    setRadioSelectedImage(value);
  };

  const handleSelectedRadioName = (e, value) => {
    if (value === RadioSelected[0].value) {
      resetNameForm();
    }
    setRadioSelectedName(value);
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

  const convertDefaultValue = () => {
    setInvalidMessage('');
    setRadioSelectedImage(RadioSelected[1].value);
    setRadioSelectedName(RadioSelected[1].value);
  };

  const handleChangeStatusApproved = () => {
    const params = {
      id: detailId,
      image_approved:
        radioSelectedImage === RadioSelected[0].value ? true : false,
      name_approved:
        radioSelectedName === RadioSelected[0].value ? true : false,
      name_invalid: nameInvalid
    };

    const hadLogo = radioSelectedImage === RadioSelected[1].value;
    const hadName = radioSelectedName === RadioSelected[1].value;

    const paramsRequestImage = hadLogo
      ? { ...params, image_invalid: logoInvalid }
      : params;

    const paramsRequestName = hadName
      ? { ...params, image_invalid: logoInvalid }
      : params;

    dispatch(userBusinessAction.updateStatusApproved.request(params));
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
    setLogoInvalid('');
    setTypeInValidLogo('');
    setRadioSelectedImage(RadioSelected[0].value);
  };
  const resetNameForm = () => {
    setNameInvalid('');
    setTypeInValidName('');
    setRadioSelectedName(RadioSelected[0].value);
  };

  const RenderImage = ({ image, name, isNew }) => {
    return (
      <Stack direction={'column'} alignItems={'center'} spacing={1}>
        <Typography variant="subtitle1">
          {isNew ? 'Thông tin chờ duyệt' : 'Thông tin trước đó'}
        </Typography>

        <ImageWrapperUpdate>
          {image === 'default_image' ? (
            <ImageContentUpdate src={''} />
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
          <Link href={detail?.image ? `${detail?.image}` : '#'}>
            <ImageContentSmall src={detail?.image ? detail?.image : ''} />
          </Link>
        </Stack>
        <RadioGroup
          name="name_approved"
          row
          value={radioSelectedImage}
          onChange={handleSelectedRadioImage}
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

        {radioSelectedImage === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <InputLabel id="type_invalid_logo ">Chọn lỗi logo</InputLabel>
              <Select
                displayEmpty
                value={typeInValidLogo}
                labelId="type_invalid_logo"
                label=" Chọn lỗi logo"
                onChange={handleChangeErrorLogo}
                size={defaultSize}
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
    radioSelectedImage,
    typeInValidLogo,
    isFocusLogo,
    sysCodeLogo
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
          value={radioSelectedName}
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
        {radioSelectedName === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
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
    radioSelectedName,
    typeInValidName,
    isFocusName,
    sysCodeName
  ]);

  const renderContentInfo = useMemo(() => {
    return (
      <Stack
        direction="row"
        justifyContent={!isMobile ? 'flex-start' : 'center'}
        alignItems={!isMobile ? 'flex-start' : 'center'}
        spacing={2}
      >
        <RenderImage image={detail?.old_image} name={detail?.old_name} />
        <RenderImage image={detail?.image} name={detail?.name} isNew={true} />
      </Stack>
    );
  }, [detail, isMobile]);

  const actionButton = useMemo(() => {
    return (
      <Stack
        direction="row"
        justifyContent="flex-start"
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
          onClick={() => handleChangeStatusApproved()}
        >
          Xác nhận và tiếp tục
        </ButtonWrapper>
      </Stack>
    );
  }, [isUpdate, logoInvalid, nameInvalid]);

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
          alignItems="stretch"
          paddingLeft={20}
          spacing={defaultSpacing}
        >
          {renderContentInfo}
        </Stack>
        <Stack
          direction="column"
          justifyContent={!isMobile ? 'flex-start' : 'center'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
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
