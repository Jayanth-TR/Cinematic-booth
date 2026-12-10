import React, { useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import Webcam from 'react-webcam';
import { ArrowLeft, Camera, Upload } from 'lucide-react';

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

export default function CameraScanner() {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [image, setImage] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalBase64 = reader.result;
        const compressed = await compressImage(originalBase64);
        setImage(compressed);
        sessionStorage.setItem('originalSizeKb', (originalBase64.length * 0.75 / 1024).toFixed(2));
        sessionStorage.setItem('compressedSizeKb', (compressed.length * 0.75 / 1024).toFixed(2));
      };
      reader.readAsDataURL(file);
    }
  };

  const capture = useCallback(async () => {
    let imageSrc = null;
    try {
      imageSrc = webcamRef.current?.getScreenshot();
    } catch (e) {
      console.warn('Webcam capture failed, using mock placeholder', e);
    }

    if (!imageSrc) {
      imageSrc = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
    }

    const compressed = await compressImage(imageSrc);
    setImage(compressed);
    sessionStorage.setItem('originalSizeKb', (imageSrc.length * 0.75 / 1024).toFixed(2));
    sessionStorage.setItem('compressedSizeKb', (compressed.length * 0.75 / 1024).toFixed(2));
  }, [webcamRef]);

  const handleRetake = () => {
    setImage(null);
  };

  const handleConfirm = () => {
    sessionStorage.setItem('scannedImage', image);
    navigate('/loading');
  };

  const selectedTheme = JSON.parse(sessionStorage.getItem('selectedTheme') || '{}');

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        px: { xs: 2, sm: 3 },
        py: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      <div className="cinema-bg" />

      <Box sx={{ width: '100%', maxWidth: 960, display: 'flex', justifyContent: 'flex-start', zIndex: 10, mb: 1 }}>
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/select-template')}
          sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
        >
          Change Theme
        </Button>
      </Box>

      <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
        <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
          <Typography
            variant="h3"
            sx={{
              color: '#F7EFE6',
              fontWeight: 700,
              fontSize: { xs: '1.45rem', sm: '1.9rem' },
            }}
          >
            Take Your Photo
          </Typography>
          <Typography variant="subtitle1" sx={{ color: '#B8A394', mt: 0.6, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
            {selectedTheme?.title ? `Theme: ${selectedTheme.title}` : 'Look straight into the camera.'}
          </Typography>
        </Box>

        <Box
          sx={{
            position: 'relative',
            width: '100%',
            maxWidth: { xs: 360, sm: 480, md: 540 },
            aspectRatio: '4 / 3',
            border: '2px solid #C89B3C',
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: '#241A14',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
          }}
        >
          {!image ? (
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              width="100%"
              height="100%"
              videoConstraints={{ facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }}
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <img src={image} alt="Captured Pose" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
        </Box>

        <Box sx={{ mt: { xs: 3, sm: 4 }, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: 480 }}>
          {!image ? (
            <>
              <Button
                variant="contained"
                startIcon={<Camera size={18} />}
                onClick={capture}
                sx={{
                  bgcolor: '#FFFFFF',
                  color: '#18110D',
                  fontWeight: 700,
                  px: 3,
                  py: 1.15,
                  '&:hover': { bgcolor: '#EDE6DF' },
                }}
              >
                Take Photo
              </Button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <Button
                variant="outlined"
                startIcon={<Upload size={18} />}
                onClick={() => fileInputRef.current.click()}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.45)',
                  color: '#FFFFFF',
                  px: 3,
                  py: 1.15,
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                }}
              >
                Upload Photo
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                onClick={handleRetake}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.45)',
                  color: '#FFFFFF',
                  px: 3,
                  py: 1.15,
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                }}
              >
                Retake
              </Button>
              <Button
                variant="contained"
                onClick={handleConfirm}
                sx={{
                  bgcolor: '#FFFFFF',
                  color: '#18110D',
                  fontWeight: 700,
                  px: 3.5,
                  py: 1.15,
                  '&:hover': { bgcolor: '#EDE6DF' },
                }}
              >
                Create Portrait
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}
