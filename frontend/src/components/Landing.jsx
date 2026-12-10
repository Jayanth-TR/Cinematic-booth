import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Printer } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const [gender, setGender] = useState(sessionStorage.getItem('userGender') || 'Male');

  const handleBegin = () => {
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
          Select your style, choose a movie layout, and capture your 4×6 portrait.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            width: '100%',
            maxWidth: '380px',
            p: { xs: 2.5, sm: 3.5 },
            bgcolor: 'rgba(36, 26, 20, 0.86)',
            backdropFilter: 'blur(8px)',
            borderRadius: 2,
            border: '1px solid rgba(200, 155, 60, 0.35)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
            boxSizing: 'border-box',
            textAlign: 'left',
          }}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{ color: '#B8A394', display: 'block', mb: 1, fontWeight: 700 }}
            >
              Select Gender
            </Typography>
            <ToggleButtonGroup
              value={gender}
              exclusive
              fullWidth
              size="medium"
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
                  py: 1.1,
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

          <Button
            variant="contained"
            size="large"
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
            Choose Layout
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
