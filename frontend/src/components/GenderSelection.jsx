import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { ArrowLeft, User, Users } from 'lucide-react';

export default function GenderSelection() {
  const navigate = useNavigate();
  const [gender, setGender] = useState(sessionStorage.getItem('userGender') || 'Male');

  const handleContinue = () => {
    sessionStorage.setItem('userGender', gender);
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
        }}
      >
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/users')}
          sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
        >
          Back to Photos
        </Button>
      </Box>

      {/* Main Card */}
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
          maxWidth: '480px',
          width: '100%',
          mx: 'auto',
          py: 2,
        }}
      >
        <Typography
          variant="h3"
          sx={{
            color: '#F7EFE6',
            fontWeight: 700,
            fontSize: { xs: '1.5rem', sm: '2rem' },
            mb: 1,
          }}
        >
          Select Gender
        </Typography>
        <Typography variant="body1" sx={{ color: '#B8A394', mb: 3 }}>
          Choose Male, Female, or Both for group photos.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            width: '100%',
            p: { xs: 2.5, sm: 3.5 },
            bgcolor: 'rgba(36, 26, 20, 0.88)',
            backdropFilter: 'blur(8px)',
            borderRadius: 2,
            border: '1px solid rgba(200, 155, 60, 0.35)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
            boxSizing: 'border-box',
          }}
        >
          <ToggleButtonGroup
            value={gender}
            exclusive
            orientation="vertical"
            fullWidth
            onChange={(_, val) => {
              if (val) setGender(val);
            }}
            sx={{
              gap: 1.25,
              '& .MuiToggleButton-root': {
                color: '#F7EFE6',
                borderColor: '#463327',
                borderRadius: '6px !important',
                borderTop: '1px solid #463327 !important',
                bgcolor: '#18110D',
                fontWeight: 700,
                textTransform: 'none',
                py: 1.4,
                display: 'flex',
                justifyContent: 'center',
                gap: 1.2,
                '&.Mui-selected': {
                  color: '#18110D',
                  bgcolor: '#C89B3C',
                  borderColor: '#C89B3C !important',
                  '&:hover': { bgcolor: '#DFB75B' },
                },
              },
            }}
          >
            <ToggleButton value="Male">
              <User size={18} />
              Male
            </ToggleButton>
            <ToggleButton value="Female">
              <User size={18} />
              Female
            </ToggleButton>
            <ToggleButton value="Both">
              <Users size={18} />
              Both (Group Photo)
            </ToggleButton>
          </ToggleButtonGroup>

          <Button
            variant="contained"
            size="large"
            onClick={handleContinue}
            sx={{
              bgcolor: '#FFFFFF',
              color: '#18110D',
              fontWeight: 700,
              py: 1.25,
              fontSize: '0.95rem',
              '&:hover': { bgcolor: '#EDE6DF' },
            }}
          >
            Choose Layout
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
