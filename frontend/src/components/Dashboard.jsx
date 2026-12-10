import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  IconButton,
} from '@mui/material';
import { ArrowLeft, RefreshCw, Pencil, Trash2, Printer, Search } from 'lucide-react';
import { fetchGuests, updateGuest, deleteGuest } from '../services/apiService';

export default function Dashboard() {
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');

  // Edit dialog state
  const [editGuest, setEditGuest] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editGender, setEditGender] = useState('Male');
  const [editTheme, setEditTheme] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadGuests = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchGuests();
      setGuests(list);
    } catch (err) {
      console.error('Failed to load guests:', err);
      setErrorMsg('Could not load guest entries. Make sure the backend server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuests();
  }, []);

  const openEdit = (guest) => {
    setEditGuest(guest);
    setEditName(guest.name || '');
    setEditPhone(guest.phone || '');
    setEditGender(guest.gender || 'Male');
    setEditTheme(guest.themeTitle || '');
  };

  const handleSaveEdit = async () => {
    if (!editGuest) return;
    if (!editName.trim() || !editPhone.trim()) return;
    setSaving(true);
    try {
      const updated = await updateGuest(editGuest.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        gender: editGender,
        themeTitle: editTheme.trim(),
      });
      setGuests((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      setEditGuest(null);
    } catch (err) {
      console.error('Update failed:', err);
      setErrorMsg('Failed to update guest entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGuest(deleteTarget.id);
      setGuests((prev) => prev.filter((g) => g.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Delete failed:', err);
      setErrorMsg('Failed to delete guest entry.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = guests.filter((g) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (g.name || '').toLowerCase().includes(q) ||
      (g.phone || '').toLowerCase().includes(q) ||
      (g.themeTitle || '').toLowerCase().includes(q)
    );
  });

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      <div className="cinema-bg" />

      {/* Top Navigation */}
      <Box
        sx={{
          width: '100%',
          maxWidth: '1240px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          zIndex: 5,
          mb: 3,
        }}
      >
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/')}
          sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
        >
          Back to Booth
        </Button>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#F7EFE6' }}>
            Guest Dashboard
          </Typography>
          <Typography variant="caption" sx={{ color: '#B8A394' }}>
            SQLite Local Storage • {guests.length} {guests.length === 1 ? 'entry' : 'entries'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Printer size={15} />}
            onClick={() => navigate('/print')}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            Print Gallery
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshCw size={15} />}
            onClick={loadGuests}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Search Bar */}
      <Box sx={{ width: '100%', maxWidth: '1240px', zIndex: 5, mb: 2.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search by name, phone number, or theme..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: <Search size={16} color="#B8A394" style={{ marginRight: 8 }} />,
              style: { color: '#F7EFE6', backgroundColor: '#241A14' },
            },
          }}
          sx={{
            maxWidth: 420,
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: '#463327' },
              '&:hover fieldset': { borderColor: '#C89B3C' },
              '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
            },
          }}
        />
      </Box>

      {/* Content */}
      <Box sx={{ width: '100%', maxWidth: '1240px', zIndex: 5, pb: 4 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        {loading ? (
          <Typography variant="body1" sx={{ color: '#B8A394', textAlign: 'center', py: 8 }}>
            Loading guest entries...
          </Typography>
        ) : filtered.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: 'center',
              bgcolor: '#241A14',
              border: '1px solid #463327',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" sx={{ color: '#F7EFE6', mb: 0.5 }}>
              No guest entries found
            </Typography>
            <Typography variant="body2" sx={{ color: '#B8A394' }}>
              Entries submitted on the landing page are automatically saved to SQLite.
            </Typography>
          </Paper>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              bgcolor: '#241A14',
              border: '1px solid #463327',
              borderRadius: 2,
              overflowX: 'auto',
            }}
          >
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: '#1E1510' }}>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Portrait</TableCell>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Name</TableCell>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Phone Number</TableCell>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Style</TableCell>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Theme</TableCell>
                  <TableCell sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>Date</TableCell>
                  <TableCell align="right" sx={{ color: '#C89B3C', fontWeight: 700, borderColor: '#463327' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((guest) => (
                  <TableRow key={guest.id} hover sx={{ '&:hover': { bgcolor: 'rgba(200, 155, 60, 0.06)' } }}>
                    <TableCell sx={{ borderColor: '#463327', py: 1.2 }}>
                      {guest.imageUrl ? (
                        <img
                          src={guest.imageUrl}
                          alt={guest.name}
                          style={{
                            width: 40,
                            height: 60,
                            objectFit: 'cover',
                            borderRadius: 4,
                            border: '1px solid #463327',
                            display: 'block',
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: 40,
                            height: 60,
                            borderRadius: 1,
                            bgcolor: '#18110D',
                            border: '1px solid #463327',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#7A6558',
                            fontSize: '0.68rem',
                          }}
                        >
                          —
                        </Box>
                      )}
                    </TableCell>
                    <TableCell sx={{ color: '#F7EFE6', fontWeight: 700, borderColor: '#463327' }}>
                      {guest.name}
                    </TableCell>
                    <TableCell sx={{ color: '#F7EFE6', borderColor: '#463327' }}>{guest.phone}</TableCell>
                    <TableCell sx={{ color: '#B8A394', borderColor: '#463327' }}>{guest.gender}</TableCell>
                    <TableCell sx={{ color: '#B8A394', borderColor: '#463327' }}>
                      {guest.themeTitle || '—'}
                    </TableCell>
                    <TableCell sx={{ color: '#B8A394', fontSize: '0.78rem', borderColor: '#463327' }}>
                      {guest.createdAt ? new Date(guest.createdAt).toLocaleString() : '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ borderColor: '#463327', whiteSpace: 'nowrap' }}>
                      <IconButton
                        size="small"
                        onClick={() => openEdit(guest)}
                        aria-label="Edit guest"
                        sx={{ color: '#FFFFFF', mr: 0.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                      >
                        <Pencil size={16} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteTarget(guest)}
                        aria-label="Delete guest"
                        sx={{ color: '#F87171', '&:hover': { bgcolor: 'rgba(248,113,113,0.12)' } }}
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Edit Guest Dialog */}
      <Dialog
        open={Boolean(editGuest)}
        onClose={() => setEditGuest(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { bgcolor: '#241A14', border: '1px solid #463327', color: '#F7EFE6' },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Guest Entry</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <Box>
            <Typography variant="caption" sx={{ color: '#B8A394', display: 'block', mb: 0.5, fontWeight: 700 }}>
              Name
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              slotProps={{ input: { style: { color: '#F7EFE6', backgroundColor: '#18110D' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: '#463327' },
                  '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
                },
              }}
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={{ color: '#B8A394', display: 'block', mb: 0.5, fontWeight: 700 }}>
              Phone Number
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              slotProps={{ input: { style: { color: '#F7EFE6', backgroundColor: '#18110D' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: '#463327' },
                  '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
                },
              }}
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={{ color: '#B8A394', display: 'block', mb: 0.5, fontWeight: 700 }}>
              Style Preference
            </Typography>
            <ToggleButtonGroup
              value={editGender}
              exclusive
              fullWidth
              size="small"
              onChange={(_, val) => val && setEditGender(val)}
              sx={{
                '& .MuiToggleButton-root': {
                  color: '#B8A394',
                  borderColor: '#463327',
                  bgcolor: '#18110D',
                  fontWeight: 700,
                  textTransform: 'none',
                  '&.Mui-selected': {
                    color: '#18110D',
                    bgcolor: '#C89B3C',
                    borderColor: '#C89B3C',
                  },
                },
              }}
            >
              <ToggleButton value="Male">Male</ToggleButton>
              <ToggleButton value="Female">Female</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <Box>
            <Typography variant="caption" sx={{ color: '#B8A394', display: 'block', mb: 0.5, fontWeight: 700 }}>
              Theme
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={editTheme}
              onChange={(e) => setEditTheme(e.target.value)}
              slotProps={{ input: { style: { color: '#F7EFE6', backgroundColor: '#18110D' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: '#463327' },
                  '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={() => setEditGuest(null)}>
            Cancel
          </Button>
          <Button variant="contained" disabled={saving} onClick={handleSaveEdit}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { bgcolor: '#241A14', border: '1px solid #463327', color: '#F7EFE6' },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Guest Entry?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#B8A394' }}>
            Are you sure you want to delete <strong style={{ color: '#F7EFE6' }}>{deleteTarget?.name}</strong> (
            {deleteTarget?.phone}) from the database?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={deleting}
            onClick={handleConfirmDelete}
            sx={{ bgcolor: '#FFFFFF', color: '#18110D', '&:hover': { bgcolor: '#EDE6DF' } }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
