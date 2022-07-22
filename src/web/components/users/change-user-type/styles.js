import styled from 'styled-components';
import { device } from 'styles/break-points';

export const ChangeUserTypeTable = styled.div`
  width: 100%;
  font-size: 14px;
  color: #212325;
  padding-top: 8px;
  ${device.down.sm`
    font-size: 10px;
  `}

  table {
    width: 100%;
    border: none;
    background: #ecedef;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
    th {
      padding: 10px;
      font-weight: 700;
      ${device.down.sm`
        padding: 8px;
      `}
    }
    tbody {
      tr {
        background: #ffffff;
        td {
          padding: 10px;
          border-top: 1px solid #dadcdf;
          ${device.down.sm`
            padding: 8px;
          `}
        }
      }
    }
  }
`;
