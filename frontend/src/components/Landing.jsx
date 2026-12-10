import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Printer, Users } from 'lucide-react';
import { createGuest } from '../services/apiService';

export default function Landing() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [errorMsg, setErrorMsg] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleBegin = async () => {
    const trimmed = name.trim();
    const trimmedPhone = phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (!trimmed) {
      setErrorMsg('Please enter your name to continue.');
      return;
    }
    if (!trimmedPhone || digitsOnly.length < 7 || digitsOnly.length > 15) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    setErrorMsg('');
    sessionStorage.setItem('userName', trimmed);
    sessionStorage.setItem('userPhone', trimmedPhone);
    sessionStorage.setItem('userGender', gender);

    setSubmitting(true);
    try {
      const savedGuest = await createGuest({ name: trimmed, phone: trimmedPhone, gender });
      if (savedGuest?.id) {
        sessionStorage.setItem('guestId', String(savedGuest.id));
      }
    } catch (err) {
      console.warn('Could not save guest to backend before navigation:', err);
    } finally {
      setSubmitting(false);
    }

    navigate('/select-template');
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        position: 'relative',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
      }}
    >
      <div className="cinema-bg" />

      {/* Top Bar */}
      <Box
        sx={{
          width: '100%',
          maxWidth: '1200px',
          mx: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
          mb: { xs: 2, sm: 0 },
        }}
      >
        <Typography
          sx={{
            color: '#C89B3C',
            fontWeight: 700,
            fontSize: '0.85rem',
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
          }}
        >
          Cinematic Studio
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.25 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Users size={16} />}
            onClick={() => navigate('/dashboard')}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.4)',
              color: '#FFFFFF',
              px: 2,
              py: 0.75,
              '&:hover': {
                borderColor: '#FFFFFF',
                bgcolor: 'rgba(255, 255, 255, 0.08)',
              },
            }}
          >
            Dashboard
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Printer size={16} />}
            onClick={() => navigate('/print')}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.4)',
              color: '#FFFFFF',
              px: 2,
              py: 0.75,
              '&:hover': {
                borderColor: '#FFFFFF',
                bgcolor: 'rgba(255, 255, 255, 0.08)',
              },
            }}
          >
            Print Gallery
          </Button>
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          maxWidth: '520px',
          width: '100%',
          mx: 'auto',
          py: 2,
        }}
      >
        <Typography
          variant="h2"
          sx={{
            color: '#F7EFE6',
            fontWeight: 700,
            fontSize: { xs: '1.9rem', sm: '2.5rem', md: '2.8rem' },
            mb: 1,
            letterSpacing: '-0.5px',
          }}
        >
          Cinematic Booth
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: '#B8A394',
            mb: 3.5,
            maxWidth: '420px',
            fontSize: { xs: '0.92rem', sm: '1rem' },
            lineHeight: 1.5,
          }}
        >
          Enter your name, choose a movie theme, and get your final avatar.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            width: '100%',
            maxWidth: '400px',
            p: { xs: 2.5, sm: 3.5 },
            bgcolor: '#241A14',
            borderRadius: 2,
            border: '1px solid #463327',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
            boxSizing: 'border-box',
            textAlign: 'left',
          }}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{ color: '#B8A394', display: 'block', mb: 0.75, fontWeight: 700 }}
            >
              Your Name
            </Typography>
            <TextField
              fullWidth
              placeholder="e.g., Arjun"
              variant="outlined"
              size="small"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleBegin();
              }}
              slotProps={{
                input: { style: { color: '#F7EFE6', backgroundColor: '#18110D' } },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: '#463327' },
                  '&:hover fieldset': { borderColor: '#C89B3C' },
                  '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
                },
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="caption"
              sx={{ color: '#B8A394', display: 'block', mb: 0.75, fontWeight: 700 }}
            >
              Phone Number
            </Typography>
            <TextField
              fullWidth
              type="tel"
              placeholder="e.g., 9876543210"
              variant="outlined"
              size="small"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleBegin();
              }}
              slotProps={{
                input: { style: { color: '#F7EFE6', backgroundColor: '#18110D' } },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: '#463327' },
                  '&:hover fieldset': { borderColor: '#C89B3C' },
                  '&.Mui-focused fieldset': { borderColor: '#C89B3C' },
                },
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="caption"
              sx={{ color: '#B8A394', display: 'block', mb: 0.75, fontWeight: 700 }}
            >
              Select Gender
            </Typography>
            <ToggleButtonGroup
              value={gender}
              exclusive
              fullWidth
              size="small"
              onChange={(_, val) => {
                if (val) setGender(val);
              }}
              sx={{
                '& .MuiToggleButton-root': {
                  color: '#B8A394',
                  borderColor: '#463327',
                  bgcolor: '#18110D',
                  fontWeight: 700,
                  textTransform: 'none',
                  py: 0.9,
                  '&.Mui-selected': {
                    color: '#18110D',
                    bgcolor: '#C89B3C',
                    borderColor: '#C89B3C',
                    '&:hover': {
                      bgcolor: '#DFB75B',
                    },
                  },
                },
              }}
            >
              <ToggleButton value="Male">Male</ToggleButton>
              <ToggleButton value="Female">Female</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {errorMsg && (
            <Typography variant="caption" sx={{ color: '#F87171', fontWeight: 700 }}>
              {errorMsg}
            </Typography>
          )}

          <Button
            variant="contained"
            size="large"
            disabled={submitting}
            onClick={handleBegin}
            sx={{
              bgcolor: '#FFFFFF',
              color: '#18110D',
              fontWeight: 700,
              mt: 0.5,
              py: 1.25,
              fontSize: '0.95rem',
              '&:hover': {
                bgcolor: '#EDE6DF',
              },
            }}
          >
            {submitting ? 'Saving...' : 'Continue'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
