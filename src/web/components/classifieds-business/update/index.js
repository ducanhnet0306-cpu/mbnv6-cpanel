import {
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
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
  ImageContentUpdate,
  ImageWrapperUpdate
} from '../style';
import { useDispatch, useSelector } from 'react-redux';
import { userBusinessAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { FilterKeys, MSG_TYPES } from 'utils';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const defaultSpacing = { xs: 1, sm: 2 };

const RadioSelectedName = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const RadioSelectedImage = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const UpdateClassifiedsBusiness = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const refInput = useRef(null);
  const paramsLocalStorage = JSON.parse(
    localStorage.getItem(FilterKeys.ClassifiedsBusiness)
  );
  const { id } = parse(location.hash, {
    parseNumbers: true
  });

  const [radioSelectedImage, setRadioSelectedImage] = useState(
    RadioSelectedImage[1].value
  );
  const [radioSelectedName, setRadioSelectedName] = useState(
    RadioSelectedName[1].value
  );
  const [invalidMessage, setInvalidMessage] = useState('');
  const [detailId, setIdDetailId] = useState();

  const {
    userBusinessDetail: { loading, detail },
    updateApproved: { loading: isUpdate, message: messageUpdate, id: idNext }
  } = useSelector(state => state.userBusiness);

  useEffect(() => {
    return () => dispatch(userBusinessAction.cleanMessage());
  }, []);

  useEffect(() => {
    if (id) {
      dispatch(userBusinessAction.getDetailUserBusiness.request({ id }));
      setIdDetailId(id);
    }
  }, [id]);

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
    foCusInput();
    setRadioSelectedImage(value);
  };

  const handleSelectedRadioName = (e, value) => {
    foCusInput();
    setRadioSelectedName(value);
  };

  const foCusInput = () => {
    refInput.current?.focus();
    refInput.current?.select();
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

  const handleChangeInvalidMessage = e => {
    setInvalidMessage(e.target.value);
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
    setRadioSelectedImage(RadioSelectedImage[1].value);
    setRadioSelectedName(RadioSelectedName[1].value);
  };

  const handleChangeStatusApproved = () => {
    const params = {
      id: detailId,
      image_approved:
        radioSelectedImage === RadioSelectedImage[0].value ? true : false,
      name_approved:
        radioSelectedName === RadioSelectedName[0].value ? true : false,
      invalid_msg: invalidMessage
    };
    dispatch(userBusinessAction.updateStatusApproved.request(params));
  };

  const RenderImage = ({ image, name, isNew }) => {
    return (
      <Stack
        direction={'column'}
        alignItems={'center'}
        spacing={{ xs: 1, sm: 2, md: 2 }}
      >
        <Typography variant="subtitle1">
          {isNew ? 'Thông tin mới' : 'Thông tin cũ'}
        </Typography>

        <ImageWrapperUpdate>
          <Link href={`${image}`}>
            <a target="_blank">
              <ImageContentUpdate
                src={
                  image === 'default_image'
                    ? '/images/default_image.png'
                    : image
                }
              />
            </a>
          </Link>
        </ImageWrapperUpdate>
        <Typography variant="subtitle1" fontWeight="bold">
          {name ? name : ''}
        </Typography>
      </Stack>
    );
  };

  const renderActionApproved = useMemo(() => {
    return (
      <>
        <Stack
          spacing={defaultSpacing}
          direction="column"
          justifyContent="space-between"
          alignItems="flex-start"
          height={'100%'}
          padding={2}
        >
          <Typography variant="subtitle1">Duyệt thông tin mới</Typography>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            justifyContent="flex-start"
            alignItems="center"
            spacing={1}
          >
            <Stack
              direction="column"
              justifyContent="center"
              alignItems="flex-start"
              spacing={1}
            >
              <Typography variant="subtitle1">Logo:</Typography>
              <RadioGroup
                name="image_approved"
                row
                value={radioSelectedImage}
                onChange={handleSelectedRadioImage}
              >
                {RadioSelectedImage.map(i => {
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
              <Typography variant="subtitle1">Tên doanh nghiệp :</Typography>
              <RadioGroup
                name="name_approved"
                row
                value={radioSelectedName}
                onChange={handleSelectedRadioName}
              >
                {RadioSelectedName.map(i => {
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
            </Stack>
            <Stack>
              {radioSelectedImage === RadioSelectedImage[1].value ||
              radioSelectedName === RadioSelectedName[1].value ? (
                <FormControl
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                >
                  <TextField
                    variant="outlined"
                    id="invalid_msg"
                    label="Lỗi"
                    type="text"
                    inputRef={refInput}
                    value={invalidMessage}
                    onChange={event => handleChangeInvalidMessage(event)}
                    sx={!isMobile ? defaultSx : defaultMaxSx}
                    size={defaultSize}
                  />
                </FormControl>
              ) : (
                <div></div>
              )}
            </Stack>
          </Stack>
        </Stack>
      </>
    );
  }, [
    isMobile,
    radioSelectedImage,
    radioSelectedName,
    invalidMessage,
    refInput
  ]);

  const renderContentInfo = useMemo(() => {
    return (
      <Stack
        spacing={defaultSpacing}
        direction={!isMobile ? 'row' : 'column'}
        alignItems={!isMobile ? 'start' : 'center'}
        justifyItems={!isMobile ? 'start' : 'center'}
        padding={2}
        divider={<Divider orientation="vertical" flexItem />}
      >
        <RenderImage image={detail?.old_image} name={detail?.old_name} />
        <RenderImage image={detail?.image} name={detail?.name} isNew={true} />
      </Stack>
    );
  }, [detail, isMobile]);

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
      <Stack spacing={defaultSpacing} direction={!isMobile ? 'row' : 'column'}>
        <Stack
          direction={'column'}
          justifyContent={'flex-start'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
        >
          {renderContentInfo}
          {!isMobile && (
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={onBackToList}
            />
          )}
        </Stack>
        <Stack
          direction={'column'}
          justifyContent={'flex-start'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
        >
          {renderActionApproved}
          <Stack justifyContent="center" alignItems="stretch">
            <ButtonWrapper
              $background="blue"
              loading={isUpdate}
              onClick={() => handleChangeStatusApproved()}
            >
              Xác nhận và tiếp tục
            </ButtonWrapper>
          </Stack>
        </Stack>
      </Stack>
      {isMobile && (
        <Stack paddingTop={3}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={onBackToList}
            showOnlyStartIcon={isMobile}
          />
        </Stack>
      )}
    </Page>
  );
};

export default UpdateClassifiedsBusiness;
