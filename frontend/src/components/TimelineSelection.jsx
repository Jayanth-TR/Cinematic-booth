import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Grid, Button, Switch, FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

import imgMedieval from '../assets/mideval-kingdom.jpg';
import imgWarrior from '../assets/legendery-warrior.jpg';
import imgVictorian from '../assets/victorian-royalty.jpg';
import imgWest from '../assets/west-explorer.jpg';
import imgChildhood from '../assets/childhood.jpg';

import imgFashion from '../assets/fashion-model.jpg';
import imgTech from '../assets/tech-entrepreneur.jpg';
import imgUrban from '../assets/urban-streetwear.jpg';
import imgJetsetter from '../assets/jetsetter.jpg';
import imgKpop from '../assets/k-pop.jpg';

import imgAiCitizen from '../assets/ai_citizen.jpg';
import imgMars from '../assets/mars_colonist.jpg';
import imgCyberpunk from '../assets/cyberpunk.jpg';
import imgInterstellar from '../assets/interstellar_explorer.jpg';
import imgGoldenDays from '../assets/golden_days.jpg';

const CATEGORIES = [
  { id: 'past', title: '🕰️ PAST ME', desc: 'Travel to a forgotten era and discover who you would have been in another age.', color: '#C89B5B', font: "'Cormorant Garamond', serif", labelColor: '#F5E6C8' },
  { id: 'present', title: '📱 PRESENT ME', desc: 'Capture the essence of your current self in modern and stylized settings.', color: '#29B6F6', font: "'Space Grotesk', sans-serif", labelColor: '#E8F4FF' },
  { id: 'future', title: '🚀 FUTURE ME', desc: 'Travel beyond tomorrow and witness your future across advanced civilizations.', color: '#9C5CFF', font: "'Rajdhani', sans-serif", labelColor: '#00E5FF' }
];

const DESTINATIONS = {
  past: [
    {
      id: 'p1',
      title: 'Medieval Kingdom',
      desc: 'Become a royal king, queen, noble warrior, or ruler of an ancient kingdom.',
      image: imgMedieval
    },
    {
      id: 'p2',
      title: 'Legendary Warrior',
      desc: 'Become a samurai, Viking, Roman commander, or historic hero.',
      image: imgWarrior
    },
    {
      id: 'p3',
      title: 'Victorian Royalty',
      desc: 'Elegant clothing, royal lifestyle, luxurious historical setting.',
      image: imgVictorian
    },
    {
      id: 'p4',
      title: 'Wild West Explorer',
      desc: 'Cowboy fashion, old frontier towns, cinematic western atmosphere.',
      image: imgWest
    },
    {
      id: 'p5',
      title: '10 Years Back',
      desc: 'Age regression: See how you looked in your 10s, 15s, and 20s. Make the person look younger.',
      image: imgChildhood
    }
  ],
  present: [
    {
      id: 'pr1',
      title: 'High Fashion Model',
      desc: 'Vogue cover style photoshoot, luxury studio lighting, high fashion attire.',
      image: imgFashion
    },
    {
      id: 'pr2',
      title: 'Tech Entrepreneur',
      desc: 'Sleek modern office, smart casual business attire, confident executive look.',
      image: imgTech
    },
    {
      id: 'pr3',
      title: 'Urban Streetwear Icon',
      desc: 'Trendy streetwear fashion, cool hoodie and sneakers, modern graffiti city backdrop.',
      image: imgUrban
    },
    {
      id: 'pr4',
      title: 'Luxury Jetsetter',
      desc: 'Private jet interior or luxury resort background, chic travel fashion, premium lifestyle vibe.',
      image: imgJetsetter
    },
    {
      id: 'pr5',
      title: 'K-Pop Superstar',
      desc: 'Modern neon stage, trendy performing outfit, professional concert lighting.',
      image: imgKpop
    }
  ],
  future: [
    {
      id: 'f1',
      title: 'AI Citizen 2050',
      desc: 'Live in a fully AI-powered society with sleek futuristic clothing.',
      image: imgAiCitizen
    },
    {
      id: 'f2',
      title: 'Mars Colonist',
      desc: "Become part of humanity's first interplanetary civilization in a space suit.",
      image: imgMars
    },
    {
      id: 'f3',
      title: 'Cyberpunk Cyberware',
      desc: 'Advanced cybernetic enhancements, neon streetwear, and futuristic city streets.',
      image: imgCyberpunk
    },
    {
      id: 'f4',
      title: 'Interstellar Explorer',
      desc: 'Starship bridge commander, high-tech uniform, window viewing a distant galaxy.',
      image: imgInterstellar
    },
    {
      id: 'f5',
      title: '10 Years Future',
      desc: 'Age progression: See how you will look in your 60s, 70s, and 80s. Make the person look older and face should match.',
      image: imgGoldenDays
    }
  ]
};

export default function TimelineSelection() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isJourneyMode, setIsJourneyMode] = useState(false);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const userAge = parseInt(sessionStorage.getItem('userAge') || '30', 10);
  const futureMin = userAge + 40;
  const futureMax = userAge + 60;

  const dynamicDestinations = {
    ...DESTINATIONS,
    past: DESTINATIONS.past.map(d => d.id === 'p5' ? {
      ...d,
      title: 'Childhood Days',
      desc: `Age regression: The user is currently ${userAge} years old. Make them look like they are 5 to 10 years old.`
    } : d),
    future: DESTINATIONS.future.map(d => d.id === 'f5' ? {
      ...d,
      title: 'Golden Years',
      desc: `Age progression: The user is currently ${userAge} years old. Make them look like they are ${futureMin} to ${futureMax} years old.`
    } : d)
  };
  const scannedImage = sessionStorage.getItem('scannedImage');
  const userName = sessionStorage.getItem('userName') || 'Explorer';

  const bentoCards = [
    {
      color: 'rgba(9, 9, 12, 0.82)',
      label: '01. TEMPORAL ECHO',
      title: '🕰️ PAST ME',
      description: 'Travel to a forgotten era and discover who you would have been in another age.',
      onClick: () => handleCategorySelect('past'),
      style: { borderTop: '4px solid #D97706' }
    },
    {
      color: 'rgba(9, 9, 12, 0.82)',
      label: '02. REAL-TIME TRANSIT',
      title: '📱 PRESENT ME',
      description: 'Capture the essence of your current self in modern and stylized settings.',
      onClick: () => handleCategorySelect('present'),
      style: { borderTop: '4px solid #0284C7' }
    },
    {
      color: 'rgba(9, 9, 12, 0.82)',
      label: '03. CHRONO FORWARD',
      title: '🚀 FUTURE ME',
      description: 'Travel beyond tomorrow and witness your future across advanced civilizations.',
      onClick: () => handleCategorySelect('future'),
      style: { borderTop: '4px solid #7C3AED' }
    }
  ];
  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleDestinationSelect = (destination) => {
    if (destination.id === 'custom') {
      setCustomPrompt('');
      setCustomDialogOpen(true);
      return;
    }

    // Save selections to sessionStorage
    sessionStorage.setItem('selectedCategory', selectedCategory || 'past');
    sessionStorage.setItem('selectedTheme', JSON.stringify(destination));
    sessionStorage.setItem('isJourneyMode', JSON.stringify(isJourneyMode));

    // If Journey mode, pick a random past and future theme as well
    if (isJourneyMode) {
      let pastTheme = null;
      let futureTheme = null;

      if (selectedCategory === 'past') {
        pastTheme = destination;
        futureTheme = dynamicDestinations.future[Math.floor(Math.random() * dynamicDestinations.future.length)];
      } else if (selectedCategory === 'future') {
        pastTheme = dynamicDestinations.past[Math.floor(Math.random() * dynamicDestinations.past.length)];
        futureTheme = destination;
      } else {
        pastTheme = dynamicDestinations.past[Math.floor(Math.random() * dynamicDestinations.past.length)];
        futureTheme = dynamicDestinations.future[Math.floor(Math.random() * dynamicDestinations.future.length)];
      }

      sessionStorage.setItem('journeyThemes', JSON.stringify({
        past: pastTheme,
        present: selectedCategory === 'present' ? destination : null,
        future: futureTheme
      }));
    }

    navigate('/loading');
  };

  return (
    <Box sx={{ width: '100vw', minHeight: '100vh', p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>

      {/* Background Starfield/Grid FX handled in CSS */}
      <div className="quantum-bg" />

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ zIndex: 10, textAlign: 'center' }}>
        <Typography variant="h3" sx={{ 
          color: '#F5F7FF', 
          fontFamily: "'Orbitron', sans-serif", 
          mb: 1, 
          fontWeight: '800',
          letterSpacing: '2px',
          textShadow: '0 0 20px rgba(156, 92, 255, 0.4)'
        }}>
          {selectedCategory ? 'SELECT YOUR DESTINATION' : 'SELECT TIMELINE CATEGORY'}
        </Typography>
        <Typography variant="subtitle1" sx={{ color: '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", mb: 3 }}>
          {selectedCategory ? 'Choose the exact coordinates for your temporal displacement' : 'Open a portal to another version of reality'}
        </Typography>
      </motion.div>

      {/* Premium Toggle (Destination view only) */}
      {selectedCategory && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ zIndex: 10, marginBottom: '1.5rem' }}>
          <Box sx={{
            p: 1.5, px: 2.5, borderRadius: 3, border: '1px solid rgba(156, 92, 255, 0.4)',
            background: 'linear-gradient(90deg, rgba(17, 21, 34, 0.9) 0%, rgba(25, 30, 45, 0.9) 100%)',
            display: 'flex', alignItems: 'center', gap: 2, backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            <Typography sx={{ color: !isJourneyMode ? '#F5F7FF' : '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", fontWeight: !isJourneyMode ? 'bold' : 'normal', fontSize: '0.85rem' }}>Single Timeline</Typography>
            <Switch
              checked={isJourneyMode}
              onChange={(e) => setIsJourneyMode(e.target.checked)}
              color="primary"
              size="small"
            />
            <Typography sx={{ color: isJourneyMode ? '#00E5FF' : '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", fontWeight: isJourneyMode ? 'bold' : 'normal', fontSize: '0.85rem' }}>
              🌟 PREMIUM: Full Timeline Journey (Past, Present, Future)
            </Typography>
          </Box>
        </motion.div>
      )}

      <Box sx={{ maxWidth: 1200, width: '100%', zIndex: 10 }}>
        <AnimatePresence mode="wait">
          {!selectedCategory ? (
            <motion.div
              key="categories"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
            >
              <Grid container spacing={3} sx={{ width: '100%', justifyContent: 'center' }}>
                {CATEGORIES.map((cat) => (
                  <Grid item xs={12} sm={6} md={4} key={cat.id}>
                    <motion.div whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.2 }}>
                      <Card
                        onClick={() => handleCategorySelect(cat.id)}
                        sx={{
                          bgcolor: '#111522',
                          border: '1px solid #191E2D',
                          borderRadius: 4,
                          cursor: 'pointer',
                          backdropFilter: 'blur(10px)',
                          minHeight: '190px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          p: 2.5,
                          transition: 'all 0.3s ease-in-out',
                          borderTop: `4px solid ${cat.color}`,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                          '&:hover': {
                            bgcolor: 'rgba(25, 30, 45, 0.9)',
                            borderColor: cat.color,
                            boxShadow: `0 12px 30px rgba(0,0,0,0.6), 0 0 20px ${cat.color}40`
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="h5" sx={{ 
                            color: cat.color, 
                            fontFamily: cat.font,
                            fontWeight: '800', 
                            mb: 1.5,
                            fontSize: '1.25rem',
                            letterSpacing: '1px'
                          }}>
                            {cat.title}
                          </Typography>
                          <Typography variant="body2" sx={{ 
                            color: '#8B93A7', 
                            fontFamily: "'Space Grotesk', sans-serif",
                            fontSize: '0.85rem', 
                            lineHeight: 1.5 
                          }}>
                            {cat.desc}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          ) : (
            <motion.div
              key="destinations"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
            >
              <Button
                startIcon={<ArrowLeft />}
                onClick={() => setSelectedCategory(null)}
                sx={{ mb: 3, color: '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", '&:hover': { color: '#F5F7FF' } }}
              >
                Back to Categories
              </Button>
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 2.5
              }}>
                {[
                  ...dynamicDestinations[selectedCategory],
                  {
                    id: 'custom',
                    title: '✍️ Create Your Own',
                    desc: 'Type your own custom scenario and let the AI build your timeline!'
                  }
                ].map((dest) => {
                  const currentCategoryObj = CATEGORIES.find(c => c.id === selectedCategory);
                  const catColor = currentCategoryObj.color;
                  const catFont = currentCategoryObj.font;
                  return (
                    <motion.div
                      key={dest.id}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ width: '100%', display: 'flex' }}
                    >
                      <Card
                        onClick={() => handleDestinationSelect(dest)}
                        sx={{
                          bgcolor: '#111522',
                          border: '1px solid #191E2D',
                          borderTop: `4px solid ${catColor}`,
                          borderRadius: 3.5,
                          cursor: 'pointer',
                          backdropFilter: 'blur(10px)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          width: '100%',
                          minHeight: '140px',
                          p: 2.5,
                          transition: 'all 0.3s ease-in-out',
                          boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
                          '&:hover': {
                            bgcolor: 'rgba(25, 30, 45, 0.9)',
                            borderColor: catColor,
                            boxShadow: `0 10px 25px rgba(0,0,0,0.5), 0 0 20px ${catColor}30`
                          }
                        }}
                      >
                        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                          <Typography variant="h6" sx={{ 
                            color: '#F5F7FF', 
                            fontFamily: catFont, 
                            fontWeight: 'bold', 
                            mb: 1.2, 
                            fontSize: '1.15rem',
                            letterSpacing: '0.5px' 
                          }}>
                            {dest.title}
                          </Typography>
                          <Typography variant="body2" sx={{ 
                            color: '#8B93A7', 
                            fontFamily: "'Space Grotesk', sans-serif", 
                            fontSize: '0.85rem', 
                            lineHeight: 1.5 
                          }}>
                            {dest.desc}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>

      {/* Custom Prompt Dialog */}
      <Dialog
        open={customDialogOpen}
        onClose={() => setCustomDialogOpen(false)}
        PaperProps={{ sx: { bgcolor: '#111522', color: '#F5F7FF', border: '1px solid rgba(156, 92, 255, 0.4)', borderRadius: 3, minWidth: '360px' } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#00E5FF', fontFamily: "'Orbitron', sans-serif" }}>Create Your Own Reality</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", mb: 3 }}>
            Describe exactly where you want to go and what you want to be. The crazier, the better!
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={3}
            placeholder="e.g. A pirate captain sailing a spaceship made of wood, holding a laser sword."
            variant="outlined"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            sx={{
              input: { color: '#F5F7FF', fontFamily: "'Space Grotesk', sans-serif" },
              textarea: { color: '#F5F7FF', fontFamily: "'Space Grotesk', sans-serif" },
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: '#191E2D' },
                '&:hover fieldset': { borderColor: '#9C5CFF' },
                '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, px: 3 }}>
          <Button onClick={() => setCustomDialogOpen(false)} sx={{ color: '#8B93A7', fontFamily: "'Space Grotesk', sans-serif", '&:hover': { color: '#F5F7FF' } }}>Cancel</Button>
          <Button
            onClick={() => {
              setCustomDialogOpen(false);
              handleDestinationSelect({ id: 'custom_generated', title: 'Custom Reality', desc: customPrompt });
            }}
            variant="contained"
            sx={{ 
              background: 'linear-gradient(135deg, #7B2FF7 0%, #9C5CFF 100%)', 
              color: '#F5F7FF', 
              fontFamily: "'Orbitron', sans-serif", 
              fontWeight: 'bold', 
              '&:hover': { background: 'linear-gradient(135deg, #9C5CFF 0%, #00E5FF 100%)', color: '#080A12' } 
            }}
            disabled={!customPrompt.trim()}
          >
            Launch Portal
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
