document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. CUSTOM CURSOR & FOLLOWER
  // ==========================================
  const cursor = document.getElementById('customCursor');
  const follower = document.getElementById('customCursorFollower');
  
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  if (cursor && follower) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instantly position the center dot
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });

    // Animate the follower ring with a slight lag (LERP) for luxurious smoothness
    const animateCursor = () => {
      const ease = 0.15; // smooth lag factor
      followerX += (mouseX - followerX) * ease;
      followerY += (mouseY - followerY) * ease;
      
      follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0)`;
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);

    // Hover states for link elements
    const links = document.querySelectorAll('a, button, select, textarea, input, summary, [role="button"]');
    links.forEach(link => {
      link.addEventListener('mouseenter', () => document.body.classList.add('hovering-link'));
      link.addEventListener('mouseleave', () => document.body.classList.remove('hovering-link'));
    });

    // Special hover states for portfolio cards
    const projects = document.querySelectorAll('.cursor-hover-project');
    projects.forEach(project => {
      project.addEventListener('mouseenter', () => document.body.classList.add('hovering-project'));
      project.addEventListener('mouseleave', () => document.body.classList.remove('hovering-project'));
    });

    // Special hover states for media triggers
    const mediaZones = document.querySelectorAll('.cursor-hover-media');
    mediaZones.forEach(zone => {
      zone.addEventListener('mouseenter', () => document.body.classList.add('hovering-media'));
      zone.addEventListener('mouseleave', () => document.body.classList.remove('hovering-media'));
    });
  }

  // ==========================================
  // 2. STICKY HEADER & SCROLLSPY ACTIVE STATES
  // ==========================================
  const header = document.getElementById('mainHeader');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const handleHeaderScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  const handleScrollspy = () => {
    let currentId = '';
    const scrollPos = window.scrollY + 120; // threshold offset

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  };
  // Event listener moved to consolidated scroll handler below

  // Smooth scroll to anchor links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.startsWith('#')) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          // Close mobile menu if open
          const navMenu = document.getElementById('navMenu');
          const menuToggle = document.getElementById('menuToggle');
          if (navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            menuToggle.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
          }

          const offsetTop = targetElement.offsetTop - 80;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // ==========================================
  // 3. INTERSECTION OBSERVER FOR FADE-IN REVEALS
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve once shown to prevent redundant calculations
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px' // triggers slightly before entry
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ==========================================
  // 4. STAT COUNTERS TICKER ANIMATION
  // ==========================================
  const statNumbers = document.querySelectorAll('[data-target]');
  
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000; // 2 seconds animation
    const startTime = performance.now();
    
    const updateCount = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      // Easing out quadratic function
      const easeProgress = progress * (2 - progress);
      const currentValue = Math.floor(easeProgress * target);
      
      // Suffix helpers
      if (el.parentNode.querySelector('.stat-label') && el.parentNode.querySelector('.stat-label').textContent.includes('Views')) {
        el.textContent = currentValue + 'M+';
      } else if (el.parentNode.querySelector('.stat-label') && el.parentNode.querySelector('.stat-label').textContent.includes('Trust')) {
        el.textContent = currentValue + '%';
      } else {
        el.textContent = currentValue + '+';
      }
      
      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        // final safety set
        if (el.parentNode.querySelector('.stat-label') && el.parentNode.querySelector('.stat-label').textContent.includes('Views')) {
          el.textContent = target + 'M+';
        } else if (el.parentNode.querySelector('.stat-label') && el.parentNode.querySelector('.stat-label').textContent.includes('Trust')) {
          el.textContent = target + '%';
        } else {
          el.textContent = target + '+';
        }
      }
    };
    
    requestAnimationFrame(updateCount);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(num => counterObserver.observe(num));

  // ==========================================
  // 5. PROCESS TIMELINE PROGRESS TRACKER
  // ==========================================
  const timelineProgress = document.getElementById('timelineProgress');
  const timelineSteps = document.querySelectorAll('.timeline-step');
  const processSection = document.getElementById('process');

  const handleTimelineProgress = () => {
    if (!processSection || !timelineProgress) return;

    const sectionTop = processSection.offsetTop;
    const sectionHeight = processSection.offsetHeight;
    const scrollPos = window.scrollY + window.innerHeight / 2;

    // Calculate vertical progress within section boundaries
    const progressStart = sectionTop + 150;
    const progressEnd = sectionTop + sectionHeight - 200;
    let percent = ((scrollPos - progressStart) / (progressEnd - progressStart)) * 100;
    
    percent = Math.max(0, Math.min(100, percent));
    timelineProgress.style.height = `${percent}%`;

    // Highlight timeline nodes as scroll passes them
    timelineSteps.forEach((step, index) => {
      const stepTop = step.offsetTop + sectionTop;
      if (scrollPos >= stepTop) {
        step.classList.add('active');
      } else if (index > 0) {
        step.classList.remove('active');
      }
    });
  };

  // Consolidated passive scroll handler for maximum rendering performance
  let scrollScheduled = false;
  const onScroll = () => {
    if (!scrollScheduled) {
      scrollScheduled = true;
      requestAnimationFrame(() => {
        handleHeaderScroll();
        handleScrollspy();
        handleTimelineProgress();
        scrollScheduled = false;
      });
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Execute initial checks
  handleHeaderScroll();
  handleTimelineProgress();

  // ==========================================
  // 6. TESTIMONIALS SLIDER
  // ==========================================
  const track = document.getElementById('testimonialsTrack');
  const prevBtn = document.getElementById('sliderPrevBtn');
  const nextBtn = document.getElementById('sliderNextBtn');
  const cards = document.querySelectorAll('.testimonial-card');
  
  if (track && prevBtn && nextBtn && cards.length > 0) {
    let currentIndex = 0;
    const totalSlides = cards.length;

    const updateSliderPosition = () => {
      const offset = currentIndex * -100;
      track.style.transform = `translateX(${offset}%)`;
    };

    nextBtn.addEventListener('click', () => {
      if (currentIndex < totalSlides - 1) {
        currentIndex++;
      } else {
        currentIndex = 0; // wrap around
      }
      updateSliderPosition();
    });

    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
      } else {
        currentIndex = totalSlides - 1; // wrap around
      }
      updateSliderPosition();
    });

    // Touch Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    const handleSwipe = () => {
      const threshold = 50;
      if (touchStartX - touchEndX > threshold) {
        // swipe left -> next
        if (currentIndex < totalSlides - 1) {
          currentIndex++;
          updateSliderPosition();
        }
      } else if (touchEndX - touchStartX > threshold) {
        // swipe right -> prev
        if (currentIndex > 0) {
          currentIndex--;
          updateSliderPosition();
        }
      }
    };
  }

  // ==========================================
  // 7. SHOWREEL MODAL LIGHTBOX
  // ==========================================
  const playBtn = document.getElementById('playShowreelBtn');
  const modal = document.getElementById('showreelModal');
  const closeBtn = document.getElementById('closeModalBtn');

  if (playBtn && modal && closeBtn) {
    const openModal = () => {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden'; // lock scroll
    };

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = ''; // unlock scroll
    };

    playBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    
    // Close modal on click outside the container
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    // Close modal on escape keypress
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // ==========================================
  // 8. MAGNETIC BUTTONS (LUXURY MICRO-ANIMATION)
  // ==========================================
  const magneticButtons = document.querySelectorAll('.magnetic-btn');

  magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const bound = btn.getBoundingClientRect();
      const btnX = bound.left + bound.width / 2;
      const btnY = bound.top + bound.height / 2;
      
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      
      const deltaX = mouseX - btnX;
      const deltaY = mouseY - btnY;
      
      // Pull strength parameters
      const pullFactor = 0.35; 
      
      // Apply translation to inner content or the button itself
      btn.style.transform = `translate3d(${deltaX * pullFactor}px, ${deltaY * pullFactor}px, 0)`;
      btn.style.transition = 'none'; // remove latency during tracking
    });

    btn.addEventListener('mouseleave', () => {
      // Smoothly snap back on mouse leave
      btn.style.transform = 'translate3d(0px, 0px, 0px)';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    });
  });

  // ==========================================
  // 9. MOBILE MENU TOGGLE
  // ==========================================
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      navMenu.classList.toggle('open');
      menuToggle.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', !isOpen);
      
      // Toggle scroll-lock on body during menu presentation
      if (!isOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });
  }

  // ==========================================
  // 10. FAQ ACCORDION TRANSITION REFINEMENTS
  // ==========================================
  const accordions = document.querySelectorAll('.faq-item');
  accordions.forEach(acc => {
    const summary = acc.querySelector('.faq-question');
    const answer = acc.querySelector('.faq-answer');
    
    if (summary && answer) {
      summary.addEventListener('click', (e) => {
        // Prevent default browser instant toggle to allow animations
        e.preventDefault();
        
        const isOpen = acc.hasAttribute('open');
        
        if (!isOpen) {
          // Open details element first
          acc.setAttribute('open', '');
          answer.style.height = '0px';
          // Force layout recalculation
          const targetHeight = answer.scrollHeight;
          answer.style.transition = 'height 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
          answer.style.height = `${targetHeight}px`;
          
          // Clear height style post transition to allow responsive adjustments
          setTimeout(() => {
            if (acc.hasAttribute('open')) {
              answer.style.height = '';
            }
          }, 400);
        } else {
          // Animate height to 0 first
          answer.style.height = `${answer.scrollHeight}px`;
          // Force layout recalculation
          answer.offsetHeight; 
          answer.style.transition = 'height 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
          answer.style.height = '0px';
          
          setTimeout(() => {
            if (!acc.querySelector('.faq-question:hover')) {
              // Wait for close animation
              acc.removeAttribute('open');
            } else {
              acc.removeAttribute('open');
            }
            answer.style.height = '';
          }, 400);
        }
      });
    }
  });

});
