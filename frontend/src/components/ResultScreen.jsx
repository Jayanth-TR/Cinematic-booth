import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper, Alert, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Download, RefreshCw, QrCode, Home } from 'lucide-react';
import { fetchImageQr } from '../services/apiService';

export default function ResultScreen() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(null);
  const [finalImage, setFinalImage] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [cloudinaryUrl, setCloudinaryUrl] = useState('');
  const [qrOpen, setQrOpen] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const userGender = sessionStorage.getItem('userGender') || 'Male';

  useEffect(() => {
    const savedTheme = sessionStorage.getItem('selectedTheme');
    const savedImage = sessionStorage.getItem('finalImageUrl');
    const savedQr = sessionStorage.getItem('qrCodeUrl');
    const savedCloud = sessionStorage.getItem('cloudinaryUrl');
    const savedErr = sessionStorage.getItem('generationError');
    if (savedTheme) setTheme(JSON.parse(savedTheme));
    if (savedImage) setFinalImage(savedImage);
    if (savedQr) setQrCodeUrl(savedQr);
    if (savedCloud) setCloudinaryUrl(savedCloud);
    if (savedErr) setErrorMsg(savedErr);
  }, []);

  const handleReset = () => {
    sessionStorage.removeItem('scannedImage');
    sessionStorage.removeItem('selectedTheme');
    sessionStorage.removeItem('finalImageUrl');
    sessionStorage.removeItem('cloudinaryUrl');
    sessionStorage.removeItem('qrCodeUrl');
    sessionStorage.removeItem('generatedPrompt');
    sessionStorage.removeItem('generationError');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userPhone');
    sessionStorage.removeItem('userGender');
    sessionStorage.removeItem('guestId');
    sessionStorage.removeItem('dslrFilename');
    navigate('/users');
  };

  const handleShowQr = async () => {
    setQrOpen(true);
    if (qrCodeUrl || !finalImage) return;
    const filename = finalImage.split('/').pop();
    if (!filename) return;
    setQrLoading(true);
    try {
      const data = await fetchImageQr(filename);
      setQrCodeUrl(data.qrCodeUrl || '');
      setCloudinaryUrl(data.cloudinaryUrl || '');
    } catch (err) {
      console.error('QR fetch failed:', err);
    } finally {
      setQrLoading(false);
    }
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
          onClick={handleShowQr}
          disabled={!finalImage}
          startIcon={<QrCode size={16} />}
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
          Show QR Code
        </Button>

        <Button
          variant="outlined"
          onClick={handleDownload}
          disabled={!finalImage}
          startIcon={<Download size={16} />}
          sx={{
            borderColor: 'rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontSize: '0.88rem',
            px: 2.5,
            py: 1,
            '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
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
          startIcon={<QrCode size={16} />}
          onClick={() => navigate('/dashboard')}
          sx={{
            borderColor: 'rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontSize: '0.88rem',
            px: 2.5,
            py: 1,
            '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
          }}
        >
          QR Gallery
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

      {/* QR Code Dialog */}
      <Dialog
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { bgcolor: '#241A14', border: '1px solid #C89B3C', color: '#F7EFE6', textAlign: 'center' },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Scan to Download</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          {qrLoading ? (
            <Typography variant="body2" sx={{ color: '#B8A394', py: 4 }}>
              Uploading & generating QR code...
            </Typography>
          ) : qrCodeUrl ? (
            <>
              <Box sx={{ p: 1.5, bgcolor: '#FFFFFF', borderRadius: 2 }}>
                <img src={qrCodeUrl} alt="Portrait QR Code" style={{ width: 220, height: 220, display: 'block' }} />
              </Box>
              <Typography variant="caption" sx={{ color: '#B8A394' }}>
                Scan with your phone camera to download your 4×6 portrait.
              </Typography>
              {cloudinaryUrl && (
                <Button
                  size="small"
                  variant="outlined"
                  href={cloudinaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Image Link
                </Button>
              )}
            </>
          ) : (
            <Typography variant="body2" sx={{ color: '#F87171', py: 3 }}>
              Could not generate QR code. Check Cloudinary credentials or internet connection.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2.5 }}>
          <Button variant="contained" onClick={() => setQrOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
