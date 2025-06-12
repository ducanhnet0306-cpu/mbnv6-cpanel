import styled, { css } from 'styled-components';
import { device } from 'styles/break-points';

export const WhiteBox = styled.div`
  padding: 16px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: rgb(16 24 40 / 10%) 0px 1px 3px,
    rgb(16 24 40 / 10%) 0px 1px 2px -1px;

  ${device.down.lg`
    border-radius: 8px;
  `}
`;

export const EditLink = styled.span`
  margin-left: auto !important;
  color: #084ab9;
  text-decoration: underline;
  cursor: pointer;
  text-underline-offset: 3px;

  ${props =>
    props.isDisabled &&
    css`
      color: #b1b3b5;
      cursor: not-allowed;
    `}
`;

export const BadgePartner = styled.div`
  border-radius: 5.5px;
  background: #f26622;
  padding: 3px 16px;
  > span {
    font-size: 12px;
    color: #fff;
    font-weight: 700;
    line-height: 18px;
  }
`;
