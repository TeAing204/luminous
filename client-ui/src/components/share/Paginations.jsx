import { Pagination, FormControl, MenuItem, Select, Box } from "@mui/material";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

const Paginations = ({ pagination, className }) => {
  const [searchParams] = useSearchParams();
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // pagination.pageNumber from backend is 0-indexed, UI is 1-indexed
  const currentPage = (pagination?.pageNumber || 0) + 1;
  const totalPages = pagination?.totalPages || 1;
  
  // rowsPerPage (limit = pageSize)
  const rowsPerPage = Number(searchParams.get("pageSize")) || 9;

  // đổi trang
  const onChangeHandler = (event, value) => {
    const params = new URLSearchParams(searchParams);
    params.set("pageNumber", value.toString());
    params.set("pageSize", rowsPerPage.toString());
    navigate(`${pathname}?${params}`);
  };

  // đổi số sản phẩm/trang
  const onRowsPerPageChange = (event) => {
    const params = new URLSearchParams(searchParams);
    params.set("pageNumber", "1"); // reset về page 1
    params.set("pageSize", event.target.value);
    navigate(`${pathname}?${params}`);
  };

  return (
    <Box className={`my-10 ${className}`} display="flex" flexWrap="wrap" justifyContent="space-between" width="100%" alignItems="center" gap={2}>
      {/* Dropdown chọn số sản phẩm/trang */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Hiển thị:</span>
        <FormControl size="small">
          <Select value={rowsPerPage} onChange={onRowsPerPageChange} sx={{borderRadius: '8px'}}>
            <MenuItem value={6}>6 / trang</MenuItem>
            <MenuItem value={9}>9 / trang</MenuItem>
            <MenuItem value={12}>12 / trang</MenuItem>
            <MenuItem value={24}>24 / trang</MenuItem>
          </Select>
        </FormControl>
      </div>

      {/* Pagination */}
      <Pagination
        count={totalPages}
        variant="outlined"
        page={currentPage}
        defaultPage={1}
        siblingCount={1}
        boundaryCount={1}
        shape="rounded"
        onChange={onChangeHandler}
        sx={{
          '& .Mui-selected': {
            backgroundColor: 'var(--main-color) !important',
            color: 'white',
          }
        }}
      />
    </Box>
  );
};

export default Paginations;
