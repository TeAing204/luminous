import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import supplierApi from '../../api/supplierApi';

export const fetchSuppliers = createAsyncThunk(
    'suppliers/fetchSuppliers',
    async (params, { rejectWithValue }) => {
        try {
            const response = await supplierApi.getAll(params);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createSupplier = createAsyncThunk(
    'suppliers/createSupplier',
    async (data, { rejectWithValue }) => {
        try {
            const response = await supplierApi.create(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const updateSupplier = createAsyncThunk(
    'suppliers/updateSupplier',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await supplierApi.update(id, data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const deleteSupplier = createAsyncThunk(
    'suppliers/deleteSupplier',
    async (id, { rejectWithValue }) => {
        try {
            const response = await supplierApi.delete(id);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

const supplierSlice = createSlice({
    name: 'suppliers',
    initialState: {
        items: [],
        pagination: {
            pageNumber: 0,
            pageSize: 10,
            totalElements: 0,
            totalPages: 0,
            last: true
        },
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSuppliers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSuppliers.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.content;
                state.pagination = {
                    pageNumber: action.payload.pageNumber,
                    pageSize: action.payload.pageSize,
                    totalElements: action.payload.totalElements,
                    totalPages: action.payload.totalPages,
                    last: action.payload.last
                };
            })
            .addCase(fetchSuppliers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default supplierSlice.reducer;
