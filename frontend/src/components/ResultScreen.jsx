import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper, Alert } from '@mui/material';
import { Download, RefreshCw, Printer, Home } from 'lucide-react';

export default function ResultScreen() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(null);
  const [finalImage, setFinalImage] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const userGender = sessionStorage.getItem('userGender') || 'Male';

  useEffect(() => {
    const savedTheme = sessionStorage.getItem('selectedTheme');
    const savedImage = sessionStorage.getItem('finalImageUrl');
    const savedErr = sessionStorage.getItem('generationError');
    if (savedTheme) setTheme(JSON.parse(savedTheme));
    if (savedImage) setFinalImage(savedImage);
    if (savedErr) setErrorMsg(savedErr);
  }, []);

  const handleReset = () => {
    sessionStorage.removeItem('scannedImage');
    sessionStorage.removeItem('selectedTheme');
    sessionStorage.removeItem('finalImageUrl');
    sessionStorage.removeItem('generatedPrompt');
    sessionStorage.removeItem('generationError');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userPhone');
    sessionStorage.removeItem('userGender');
    sessionStorage.removeItem('guestId');
    sessionStorage.removeItem('dslrFilename');
    navigate('/users');
  };

  const handleDownload = async () => {
    if (!finalImage) return;
    try {
      const response = await fetch(finalImage);
      const blob = await response.blob();
      const objUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = `cinematic-${theme?.id || 'poster'}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(objUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2.5,
        py: { xs: 2.5, sm: 3.5 },
        px: { xs: 2, sm: 3 },
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      <div className="cinema-bg" />

      {/* Title */}
      <Box sx={{ zIndex: 10, textAlign: 'center' }}>
        <Typography
          variant="h4"
          sx={{
            color: '#F7EFE6',
            fontWeight: 700,
            fontSize: { xs: '1.35rem', sm: '1.75rem' },
          }}
        >
          Your Portrait
        </Typography>
        <Typography variant="body2" sx={{ color: '#C89B3C', mt: 0.4, fontWeight: 700 }}>
          {theme?.title ? `${theme.title} (${userGender})` : `4×6 Portrait (${userGender})`}
        </Typography>
      </Box>

      {/* 4x6 Poster Preview */}
      <Box sx={{ zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {errorMsg ? (
          <Alert severity="error" sx={{ maxWidth: 420 }}>
            {errorMsg}
          </Alert>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 1,
              bgcolor: '#241A14',
              borderRadius: 2,
              border: '1px solid #C89B3C',
              boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
            }}
          >
            <Box
              sx={{
                bgcolor: '#18110D',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                borderRadius: 1,
              }}
            >
              {finalImage ? (
                <img
                  src={finalImage}
                  alt="Generated Cinematic Poster"
                  style={{
                    display: 'block',
                    maxHeight: '68dvh',
                    maxWidth: '90vw',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <Typography variant="body2" sx={{ color: '#B8A394', p: 4 }}>
                  Loading image...
                </Typography>
              )}
            </Box>
          </Paper>
        )}
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 900, zIndex: 10 }}>
        <Button
          variant="contained"
          onClick={handleDownload}
          disabled={!finalImage}
          startIcon={<Download size={16} />}
          sx={{
            bgcolor: '#FFFFFF',
            color: '#18110D',
            fontWeight: 700,
            fontSize: '0.88rem',
            px: 2.8,
            py: 1,
            '&:hover': { bgcolor: '#EDE6DF' },
          }}
        >
          Download
        </Button>

        <Button
          variant="outlined"
          startIcon={<RefreshCw size={16} />}
          onClick={() => navigate('/select-template')}
          sx={{
            borderColor: 'rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontSize: '0.88rem',
            px: 2.5,
            py: 1,
            '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
          }}
        >
          Try Another Theme
        </Button>

        <Button
          variant="outlined"
          startIcon={<Printer size={16} />}
          onClick={() => navigate('/print')}
          sx={{
            borderColor: 'rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontSize: '0.88rem',
            px: 2.5,
            py: 1,
            '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
          }}
        >
          Dashboard / Print
        </Button>

        <Button
          variant="outlined"
          onClick={handleReset}
          startIcon={<Home size={16} />}
          sx={{
            borderColor: 'rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontSize: '0.88rem',
            px: 2.5,
            py: 1,
            '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
          }}
        >
          Back to Users
        </Button>
      </Box>
    </Box>
  );
}
