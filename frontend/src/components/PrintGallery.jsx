import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Card, CardContent, Alert } from '@mui/material';
import { ArrowLeft, Printer, RefreshCw, Download, Film } from 'lucide-react';
import { fetchGeneratedImages } from '../services/apiService';

export default function PrintGallery() {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [printTarget, setPrintTarget] = useState(null);

  const loadImages = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchGeneratedImages();
      setImages(list);
    } catch (err) {
      console.error('Failed to load gallery:', err);
      setErrorMsg('Could not load captured images. Make sure the backend server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();
  }, []);

  const handlePrint = (item) => {
    setPrintTarget(item);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleDownload = async (item) => {
    try {
      const response = await fetch(item.imageUrl);
      const blob = await response.blob();
      const objUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = item.filename || 'cinematic-poster.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(objUrl);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  return (
    <>
      {/* Hidden 4x6 Print-only sheet */}
      {printTarget && (
        <Box
          className="print-only-sheet"
          sx={{
            display: 'none',
            width: '4in',
            height: '6in',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#FFFFFF',
            overflow: 'hidden',
          }}
        >
          <img
            src={printTarget.imageUrl}
            alt={printTarget.filename}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </Box>
      )}

      {/* Screen UI */}
      <Box
        className="no-print"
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

        {/* Header Bar */}
        <Box
          sx={{
            width: '100%',
            maxWidth: '1320px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 5,
            mb: 3,
            flexWrap: 'wrap',
            gap: 2,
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
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: '#F7EFE6',
              }}
            >
              Print Gallery
            </Typography>
            <Typography variant="caption" sx={{ color: '#B8A394' }}>
              All captured portraits • 4×6 portrait print
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={loadImages}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            Refresh
          </Button>
        </Box>

        {/* Body */}
        <Box sx={{ width: '100%', maxWidth: '1320px', zIndex: 5, pb: 4 }}>
          {loading ? (
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <Typography variant="body1" sx={{ color: '#B8A394' }}>
                Loading gallery...
              </Typography>
            </Box>
          ) : errorMsg ? (
            <Alert severity="error" sx={{ maxWidth: 600, mx: 'auto' }}>
              {errorMsg}
            </Alert>
          ) : images.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 10, color: '#B8A394' }}>
              <Film size={40} color="#C89B3C" />
              <Typography variant="h6" sx={{ mt: 2, color: '#F7EFE6' }}>
                No portraits captured yet
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Create your first portrait in the booth to see it here.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                  lg: 'repeat(4, 1fr)',
                  xl: 'repeat(5, 1fr)',
                },
                gap: { xs: 2, sm: 2.5 },
              }}
            >
              {images.map((item) => (
                <Card
                  key={item.filename}
                  sx={{
                    bgcolor: '#241A14',
                    borderRadius: 2,
                    border: '1px solid #463327',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      aspectRatio: '2 / 3',
                      bgcolor: '#18110D',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.filename}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>

                  <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          color: '#F7EFE6',
                          fontSize: '0.95rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.userName || 'Guest'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#C89B3C', display: 'block', fontWeight: 700 }}>
                        {item.themeTitle || 'Cinematic Poster'}
                      </Typography>
                      {item.userPhone && (
                        <Typography variant="caption" sx={{ color: '#B8A394', display: 'block', fontSize: '0.75rem' }}>
                          {item.userPhone}
                        </Typography>
                      )}
                      <Typography variant="caption" sx={{ color: '#B8A394', fontSize: '0.72rem' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : item.filename}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        startIcon={<Printer size={15} />}
                        onClick={() => handlePrint(item)}
                        sx={{
                          bgcolor: '#FFFFFF',
                          color: '#18110D',
                          fontWeight: 700,
                          '&:hover': { bgcolor: '#EDE6DF' },
                        }}
                      >
                        Print
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleDownload(item)}
                        sx={{
                          minWidth: 40,
                          px: 1.2,
                          borderColor: 'rgba(255, 255, 255, 0.45)',
                          color: '#FFFFFF',
                          '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                        }}
                      >
                        <Download size={15} />
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}
