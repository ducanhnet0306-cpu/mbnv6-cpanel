import V2Dialog from 'components/v2/common/dialog';
import React, { memo } from 'react';
import {
  ImageWrapper,
  ItemContent,
  Title,
  Wrapper,
  WrapperAvatar
} from './style';
import { useIsMobile } from 'hooks';
import { useSelector } from 'react-redux';

const ModalInfo = memo(ModalInfo, ({ modalInfo, setModalInfo, data }) => {
  const isMobile = useIsMobile();
  const { citiesConfig } = useSelector(state => state.city);
  console.log('data >>>', data);

  const AvatarContent = () => {
    return (
      <WrapperAvatar>
        <ImageWrapper isMobile={isMobile}>
          {data.avatar ? (
            <img className="image-content" src={data.avatar} />
          ) : (
            <img className="image-content" src="/images/default_avatar.png" />
          )}
        </ImageWrapper>
        <div className="left-info">
          <Title>{data.full_name}</Title>
        </div>
      </WrapperAvatar>
    );
  };

  const contentDialog = () => {
    return (
      <Wrapper>
        <AvatarContent />
        <div className="item-content">
          <Title>Liên hệ với tôi qua</Title>
          <ItemContent>
            <div className="content-label">Số điện thoại</div>
            <div className="content-value">{data.phone}</div>
          </ItemContent>
        </div>
      </Wrapper>
    );
  };

  return (
    <V2Dialog
      open={modalInfo}
      setModal={setModalInfo}
      title="Hồ sơ ứng viên"
      typeScroll="paper"
      renderContent={contentDialog()}
    />
  );
});

export default ModalInfo;
