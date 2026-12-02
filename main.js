document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('.scene[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const revealItems = document.querySelectorAll('.reveal');
  const video = document.querySelector('.scene-video');
  const body = document.body;

  /* --- MUSIC PLAYER --- */
  const playerTrack = document.getElementById('playerTrack');
  const playerArtist = document.getElementById('playerArtist');
  const playerArt = document.getElementById('playerArt');
  const playerProgress = document.getElementById('playerProgress');
  const playerPlay = document.getElementById('playerPlay');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const playerPrev = document.getElementById('playerPrev');
  const playerNext = document.getElementById('playerNext');
  const playlistItems = document.querySelectorAll('.playlist li');

  let currentTrackIndex = 0;
  let isPlaying = false;
  let progressInterval = null;
  let progressValue = 35;

  const tracks = Array.from(playlistItems).map(li => ({
    track: li.getAttribute('data-track') || '',
    artist: li.getAttribute('data-artist') || '',
    image: li.getAttribute('data-image') || ''
  }));

  function loadTrack(index) {
    if (!tracks.length) return;
    if (index < 0) index = tracks.length - 1;
    if (index >= tracks.length) index = 0;
    currentTrackIndex = index;

    const t = tracks[index];
    playerTrack.textContent = t.track;
    playerArtist.textContent = t.artist;
    playerArt.src = t.image;
    progressValue = 0;
    playerProgress.style.width = '0%';

    playlistItems.forEach((li, i) => {
      li.style.color = i === index ? 'var(--parchment)' : '';
      li.style.textShadow = i === index ? '0 0 12px rgba(217, 119, 6, 0.3)' : '';
    });
  }

  function togglePlay() {
    isPlaying = !isPlaying;

    if (isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
      startProgress();
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
      stopProgress();
    }
  }

  function startProgress() {
    stopProgress();
    progressInterval = setInterval(() => {
      progressValue += 0.3;
      if (progressValue >= 100) {
        progressValue = 0;
        loadTrack(currentTrackIndex + 1);
      }
      playerProgress.style.width = progressValue + '%';
    }, 100);
  }

  function stopProgress() {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  }

  if (playerPlay) {
    playerPlay.addEventListener('click', togglePlay);
  }

  if (playerPrev) {
    playerPrev.addEventListener('click', () => {
      loadTrack(currentTrackIndex - 1);
      if (isPlaying) startProgress();
    });
  }

  if (playerNext) {
    playerNext.addEventListener('click', () => {
      loadTrack(currentTrackIndex + 1);
      if (isPlaying) startProgress();
    });
  }

  playlistItems.forEach((li, index) => {
    li.addEventListener('click', () => {
      loadTrack(index);
      if (!isPlaying) togglePlay();
    });
  });

  loadTrack(0);

  /* --- SCROLL SPY & ACTIVE NAV --- */
  function setActiveSection(activeId) {
    body.classList.remove('is-home', 'is-menu', 'is-music', 'is-jobs');
    body.classList.add(`is-${activeId}`);

    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('data-section') === activeId);
    });
  }

  function updateActiveSectionFromScroll() {
    const scrollMarker = window.scrollY + window.innerHeight * 0.38;
    let currentId = 'home';

    sections.forEach(section => {
      const top = section.offsetTop;
      if (scrollMarker >= top) {
        currentId = section.id;
      }
    });

    setActiveSection(currentId);
  }

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateActiveSectionFromScroll();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  updateActiveSectionFromScroll();

  /* --- HERO VIDEO VISIBILITY --- */
  if (video) {
    video.addEventListener('error', () => {
      video.style.display = 'none';
    });

    const homeSection = document.getElementById('home');
    if (homeSection && 'IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              /* Autoplay blocked by browser policy - poster shows instead */
            });
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.1 });

      videoObserver.observe(homeSection);
    }
  }

  /* --- SCROLL REVEAL --- */
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }
});
