import styled, { css } from 'styled-components';

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  .item-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

export const WrapperAvatar = styled.div`
  display: flex;
  flex-direction: row;
  gap: 8px;
  .left-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    justify-content: flex-start;
    align-items: stretch;
  }
`;

export const Title = styled.div`
  font-weight: 700;
  font-size: 14px;
  line-height: 21px;
  color: #000000;
`;
export const SubTitle = styled.div`
  font-weight: 700;
  font-size: 13px;
  line-height: 19.5px;
  color: #000000;
`;

export const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 80px;
  width: 80px;
  .image-content {
    max-width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
`;

export const ItemContent = styled.div`
  gap: 2;
  display: flex;
  flex-direction: column;

  .content-label {
    font-weight: 400;
    font-size: 13px;
    line-height: 19.5px;
    color: #808089;
  }
  .content-value {
    font-weight: 400;
    font-size: 14px;
    line-height: 21px;
    color: #000000;
    gap: 8px;
    position: relative;
    ::after {
      position: absolute;
      content: '';
      width: 100%;
      background-color: #ecedef;
      height: 1px;
      bottom: 0;
      left: 0;
    }
  }
  .content-tag {
    display: flex;
    flex-direction: row;
    width: auto;
    flex-wrap: wrap;
    gap: 8px;
    position: relative;

    .tag {
      padding: 2px 8px;
      border-radius: 4px;
      background-color: #dcf4fd;
    }
  }
`;
