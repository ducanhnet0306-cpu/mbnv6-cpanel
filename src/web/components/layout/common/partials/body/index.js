import AddIcon from '@mui/icons-material/Add';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Breadcrumbs, Button, Link } from '@mui/material';
import NativeLink from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';

function Page({ title = null, BreadcrumbRender, handleAdd, children }) {
  return (
    <>
      {BreadcrumbRender && (
        <div style={{ marginBottom: 16 }}>{BreadcrumbRender}</div>
      )}
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        {title !== null && (
          <div
            style={{
              font: 'inter',
              color: '#FF641E',
              fontSize: 20,
              fontWeight: 600
            }}
          >
            {title}
          </div>
        )}

        {handleAdd && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            size="small"
            onClick={handleAdd}
          >
            Thêm mới
          </Button>
        )}
      </div>
      {children}
    </>
  );
}

const Box = styled.div`
  ${props => props.isPadding && 'padding: 24px;'}
  gap: 10px;
  background: white;
  border-radius: 12px;
  box-shadow: rgb(16 24 40 / 10%) 0px 1px 3px,
    rgb(16 24 40 / 10%) 0px 1px 2px -1px;
  margin-bottom: 24px;
  align-self: ${props =>
    props.fullWidth
      ? 'auto'
      : props.align === 'left'
      ? 'start'
      : props.align === 'right'
      ? 'end'
      : 'center'};
`;
Box.propTypes = {
  fullWidth: PropTypes.bool,
  isPadding: PropTypes.bool,
  align: PropTypes.oneOf(['left', 'right', 'center'])
};
Box.defaultProps = {
  fullWidth: false,
  isPadding: true,
  align: 'center'
};

function BreadCrumb({ options = [] }) {
  return (
    <Breadcrumbs
      aria-label="breadcrumb"
      separator={<NavigateNextIcon fontSize="small" />}
    >
      <Link color="inherit" sx={{ display: 'flex', alignItems: 'center' }}>
        <HomeIcon sx={{ mr: 0.5 }} fontSize="medium" />
      </Link>
      {options.map(x => (
        <NativeLink href={x.uri || 'javascript:;'} key={x.uri || 'last'}>
          <Link
            underline="none"
            color={x.uri ? 'inherit' : 'black'}
            href={x.uri}
          >
            {x.label}
          </Link>
        </NativeLink>
      ))}
    </Breadcrumbs>
  );
}

export { Page, Box, BreadCrumb };

export * from './filter';

// const BC_data = [{ uri: '/test', label: 'Test' }, { label: 'Dự án' }];

// export function Test() {
//   return (
//     <Page
//       title="Quản lý danh sách dự án"
//       BreadcrumbRender={<BreadCrumb options={BC_data} />}
//       handleAdd={() => alert('ok')}
//     >
//       <Box fullWidth>
//         <p>test1</p>
//         <div style={{ background: 'red', width: 200 }}>lmao</div>
//       </Box>
//       <Box align="left">
//         <p>test1</p>
//         <div style={{ background: 'red', width: 200 }}>lmao</div>
//       </Box>
//       <Box align="center">
//         <p>test1</p>
//         <div style={{ background: 'red', width: 200 }}>lmao</div>
//       </Box>
//       <Box align="right">
//         <p>test1</p>
//         <div style={{ background: 'red', width: 200 }}>lmao</div>
//       </Box>
//     </Page>
//   );
// }
