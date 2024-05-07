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
  width: 100%;
  .left-info {
    width: 70%;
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
    width: auto;
    &.verify::after {
      content: 'Đã xác thực';
      margin-left: 4px;
      background-color: #078959;
      border-radius: 4px;
      padding: 4px;
      color: #ffffff;
      font-size: 10px;
      font-weight: 400;
      line-height: 15px;
    }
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
    .phone {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 8px;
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

export const WrapperSatisfied = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  color: #000000;
  padding: 4px 8px;
  border-radius: 16px;
  height: 26px;
  background-color: #fcff8f;
  width: ${props => (props.isready ? '95px' : '100%')};

  .icon {
    width: 16px;
    height: 16px;
    background: url(/images/icons/jobseeker-satisfied.svg) no-repeat center;
  }
  .title {
    font-weight: 700;
    font-size: 12px;
    line-height: 18px;
  }
  span {
    font-weight: 400;
    font-size: 12px;
    line-height: 18px;
  }
`;

export const ProgressBarWrapper = styled.div`
  max-width: calc(100% - ${props => (props.isatisfied ? '90' : '154')}px);
  width: 100%;
  height: 6px;
  background-color: #fff;
  border-radius: 8px;

  .actived {
    height: 6px;
    border-radius: 8px;
    background-color: #c6cb16;
    width: ${props => props.percentage + '%'};
  }
`;

export const SatisfiedDes = styled.span`
  display: flex;
  flex-direction: row;
  color: ${props => (props.isatisfied ? '#078959' : '#e59900')};
  gap: 4px;
  padding-left: 8px;
  .icon {
    width: 16px;
    height: 16px;
    background: url(/images/icons/jobseeker-waiting.svg) no-repeat center;
  }
  .icon-satisfied {
    width: 16px;
    height: 16px;
    background: url(/images/icons/candidate-status-already.svg) no-repeat center;
  }
  font-weight: 400;
  font-size: 12px;
  line-height: 18px;
`;
