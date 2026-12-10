import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Card, CardContent, Alert } from '@mui/material';
import { Camera, Trash2, Sparkles, RefreshCw, Printer, Upload } from 'lucide-react';
import { fetchDslrImages, fetchDslrImageBase64, deleteDslrImage } from '../services/apiService';

const compressImage = (base64Str, maxWidth = 1024, maxHeight = 1024, quality = 0.92) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

export default function UsersGallery() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyFile, setBusyFile] = useState('');

  const loadImages = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const list = await fetchDslrImages();
      setImages(list);
      setErrorMsg('');
    } catch (err) {
      console.error('Failed to load DSLR images:', err);
      if (!silent) {
        setErrorMsg('Could not reach backend to read the dslr/ folder.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadImages(false);
    const timer = setInterval(() => loadImages(true), 2000);
    return () => clearInterval(timer);
  }, []);

  const handleDelete = async (filename) => {
    setBusyFile(filename);
    try {
      await deleteDslrImage(filename);
      setImages((prev) => prev.filter((item) => item.filename !== filename));
    } catch (err) {
      console.error('Delete failed:', err);
      setErrorMsg(`Failed to delete ${filename}.`);
    } finally {
      setBusyFile('');
    }
  };

  const handleAddLayout = async (filename) => {
    setBusyFile(filename);
    try {
      const res = await fetchDslrImageBase64(filename);
      if (res?.base64Image) {
        sessionStorage.setItem('scannedImage', res.base64Image);
        sessionStorage.setItem('dslrFilename', filename);
        navigate('/select-gender');
      }
    } catch (err) {
      console.error('Failed to load image:', err);
      setErrorMsg(`Could not load ${filename}.`);
    } finally {
      setBusyFile('');
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result);
        sessionStorage.setItem('scannedImage', compressed);
        sessionStorage.setItem('dslrFilename', file.name);
        navigate('/select-gender');
      };
      reader.readAsDataURL(file);
    }
  };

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

      {/* Top Bar */}
      <Box
        sx={{
          width: '100%',
          maxWidth: '1320px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          zIndex: 5,
          mb: 3,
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
          Cinematic Booth
        </Typography>

        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<Upload size={15} />}
            onClick={() => fileInputRef.current.click()}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            Upload Photo
          </Button>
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
            Dashboard / Print
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshCw size={15} />}
            onClick={() => loadImages(false)}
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

      {/* Header */}
      <Box sx={{ textAlign: 'center', zIndex: 5, mb: 3.5, maxWidth: 680 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: '#F7EFE6',
            fontSize: { xs: '1.5rem', sm: '2rem' },
            mb: 0.75,
          }}
        >
          Captured DSLR Photos
        </Typography>
        <Typography variant="body1" sx={{ color: '#B8A394' }}>
          Take a photo on the DSLR camera, then select <strong>Add Layout</strong> on your photo or <strong>Delete</strong> to remove it.
        </Typography>
      </Box>

      {/* Grid */}
      <Box sx={{ width: '100%', maxWidth: '1320px', zIndex: 5, pb: 4 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ maxWidth: 600, mx: 'auto', mb: 2.5 }}>
            {errorMsg}
          </Alert>
        )}

        {loading ? (
          <Typography variant="body1" sx={{ color: '#B8A394', textAlign: 'center', py: 10 }}>
            Checking dslr/ folder...
          </Typography>
        ) : images.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
              maxWidth: 460,
              mx: 'auto',
              bgcolor: 'rgba(36, 26, 20, 0.86)',
              backdropFilter: 'blur(8px)',
              borderRadius: 2,
              border: '1px solid rgba(200, 155, 60, 0.35)',
            }}
          >
            <Camera size={40} color="#C89B3C" />
            <Typography variant="h6" sx={{ mt: 2, color: '#F7EFE6' }}>
              Waiting for DSLR Photos
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.75, color: '#B8A394' }}>
              Photos saved into the <strong>dslr/</strong> folder will appear here automatically.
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
              },
              gap: { xs: 2, sm: 2.5 },
            }}
          >
            {images.map((item) => {
              const isBusy = busyFile === item.filename;
              return (
                <Card
                  key={item.filename}
                  sx={{
                    bgcolor: 'rgba(36, 26, 20, 0.9)',
                    backdropFilter: 'blur(8px)',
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
                      aspectRatio: '3 / 4',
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

                  <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{
                          color: '#F7EFE6',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.filename}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#B8A394' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        disabled={isBusy}
                        startIcon={<Trash2 size={15} />}
                        onClick={() => handleDelete(item.filename)}
                        sx={{
                          borderColor: 'rgba(255, 255, 255, 0.45)',
                          color: '#FFFFFF',
                          '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                        }}
                      >
                        Delete
                      </Button>
                      <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        disabled={isBusy}
                        startIcon={<Sparkles size={15} />}
                        onClick={() => handleAddLayout(item.filename)}
                        sx={{
                          bgcolor: '#FFFFFF',
                          color: '#18110D',
                          fontWeight: 700,
                          '&:hover': { bgcolor: '#EDE6DF' },
                        }}
                      >
                        {isBusy ? 'Loading...' : 'Add Layout'}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
}
