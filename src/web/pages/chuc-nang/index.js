import { useSelector, useDispatch, shallowEqual } from 'react-redux';
import { useEffect, useState } from 'react';
import { func } from '../../redux/actions/function-action';
import styled from 'styled-components';
import { TextField, Paper, TableContainer, Table, TableHead, TableBody, TableRow, TableCell, Select, MenuItem, Button, Stack } from '@mui/material';



const Function = () => {
  // states.
  const dispatch = useDispatch();
  const getAllFunctions = ({ offset, limit, keyword }) => {
    dispatch(func.getAllFunctions.request({ offset: offset, limit: limit, keyword: keyword }))
  }

  const functions = useSelector((state) => state.func);
  const [input, setInput] = useState({
    offset: 0,
    limit: 10000,
    keyword: "",
    isActive: true,
  })

  const [isActive, setIsActive] = useState('');

  const [data, setData] = useState([]);

  // effects.
  useEffect(() => {
    if (functions){
      setData(functions.items)
      setIsActive('');
    }
  },[functions])

  useEffect(() => {
  }, [dispatch])

  useEffect(() => {
    console.log('changeIsActive')
    handleIsActiveFilter(isActive);
  },[isActive])

  // functions
  const handleChange = (value) => (event) => {
    setInput({ ...input, [value]: event.target.value });
  }
  const handleValueChange = (event) => {
    setIsActive(event.target.value)
  }

  const handleIsActiveFilter = (state) =>{
    console.log(state)
    switch (state) {
      case '': {
        setData([...functions.items]);
        break;
      } 
      case 'true': {
        let _temp = functions.items.filter(item => item.is_active == true)
        // console.log(_temp)
        setData(_temp);
        break;
      }

      case 'false': {
        let _temp = functions.items.filter(item => item.is_active == false);
        // console.log(_temp)
        setData(_temp);
        break;
      }

      default: {
        setData(functions.items);
        break;
      }
    }
  }

  const headCells = [
    { id: 'index', numeric: false, disablePadding: true, label: "Index" },
    { id: 'code', numeric: false, disablePadding: false, label: "Code" },
    { id: 'name', numeric: false, disablePadding: false, label: "Name" },
    { id: 'is_active', numeric: false, disablePadding: false, label: "Alive " },
  ]

  return <>
    <div style={{ width: '100vw', height: '100vh', margin: 10 }}>
      {/* <button onClick={(e) => { e.preventDefault(); getAllFunctions({ offset: 0, limit: 100, keyword: "" }) }}>Fetch</button> */}
      <button onClick={(e) => { e.preventDefault; console.log(data) }}>Show</button>
      <Stack direction="row" spacing={3}>
        <TextField
          id="keyword"
          label="Từ khoá"
          defaultValue=""
          variant="outlined"
          onChange={handleChange("keyword")}
        />

        <Button
          variant="outlined"
          onClick={(e) => { e.preventDefault(); getAllFunctions({ offset: input.offset, limit: input.limit, keyword: input.keyword }) }}
        >
          Hiển thị
        </Button>

        <Select
          variant="outlined"
          value={isActive}
          displayEmpty
          onChange={handleValueChange}
        >
          <MenuItem value={""}> Không chọn </MenuItem>
          <MenuItem value={"true"}>Đang sử dụng</MenuItem>
          <MenuItem value={"false"}>Không sử dụng</MenuItem>
        </Select>



      </Stack>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {headCells.map(headCell => (
                <TableCell
                  key={headCell.id}
                  align={headCell.numeric ? 'right' : 'left'}
                  k
                >{headCell.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {data && data.map(item => (
              <TableRow
                key={item.code}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell>{item.id}</TableCell>
                <TableCell>{item.code}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.is_active ? "♦" : ""}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  </>
}

export default Function;


